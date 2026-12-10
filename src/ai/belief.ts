// 角色归属推断（belief）。
//
// 模型：选角是一个顺序过程。面朝下移除 1 张（均匀），随后按 pickOrder 每人从剩余牌中选 1 张，
// 选择概率 = (1-ε)·softmax(偏好/τ) + ε·均匀。偏好来自 roleModel 在公开局面上的收益估计，
// 再叠加该玩家历史选角频率。观测约束：
//   - 面朝上移除、我自己的角色、已揭示角色、潮汐天文台看到的面朝下牌；
//   - 我选角时看到的可选集合 seen：我之前的人拿走的都不在 seen 中，之后的人拿的都在 seen 中；
//   - 行动阶段：尚未揭示的玩家，其角色钟序必然大于当前呼叫。
// 在这些约束下枚举全部一致的分配（规模 ≤ 几千），按似然加权，得到每名对手持有每个角色的后验。

import type { GameState, PlayerId, PlayerView, RoleId } from '../engine/types.ts';
import {
  PHANTOM,
  ROLE_IDS,
  ROLE_ORDER,
  makeCtx,
  playerValue,
  pubsFromView,
  sc,
  type PubPlayer,
} from './evaluate.ts';
import { estimateRole } from './roleModel.ts';
import { roleFrequency } from './memory.ts';
import type { BotMemory, Rng } from './types.ts';
import { weightedIndex } from './rng.ts';

export const NOBODY = -1;

export interface World {
  /** 按玩家 id：已选角玩家的角色（未选者为 null）。 */
  roles: (RoleId | null)[];
  faceDown: RoleId;
  weight: number;
}

export interface Belief {
  me: PlayerId;
  /** 对手 id -> 角色 -> 概率。只含已选角的对手；每名对手的概率和为 1。 */
  probs: Record<PlayerId, Partial<Record<RoleId, number>>>;
  /** 角色 -> 持有者 -> 概率（NOBODY = 面朝下/剩余/尚未被选）。 */
  holder: Record<RoleId, Record<number, number>>;
  worlds: World[];
  total: number;
  /** 偏好效用 prefs[p][roleIndex]。 */
  prefs: number[][];
  /** 可参与选角的角色（去掉面朝上移除）。 */
  pool: RoleId[];
  pickedCount: number;
  pickOrder: PlayerId[];
  temp: number;
  epsilon: number;
  /** 约束是否被放宽过（数据不一致时）。 */
  relaxed: number;
}

export interface BeliefOptions {
  /** 偏好温度（分数当量）。 */
  temp?: number;
  /** 均匀混合比例（建模不可预测的人类）。 */
  epsilon?: number;
  /** 忽略偏好，只用硬约束（easy 难度）。 */
  uniform?: boolean;
  /** 覆盖偏好（测试用）。 */
  prefs?: number[][];
}

const RIDX: Record<RoleId, number> = Object.fromEntries(ROLE_IDS.map((r, i) => [r, i])) as Record<RoleId, number>;

/** 选角时刻的公开局面（优先使用记忆中的快照）。 */
function draftPubs(view: PlayerView, mem: BotMemory | null): PubPlayer[] {
  const cur = pubsFromView(view);
  const snap = mem?.snapshots[view.round];
  if (!snap) return cur;
  return cur.map((p) => {
    const s = snap[p.id];
    if (!s || p.id === view.me) return p;
    return {
      ...p,
      gold: s.gold,
      hand: Array.from({ length: s.handCount }, () => PHANTOM),
      city: s.city.map((d) => sc({ uid: -1, defId: d })),
    };
  });
}

/** 计算每名玩家对每个角色的偏好效用。 */
export function computePrefs(view: PlayerView, mem: BotMemory | null): number[][] {
  const pubs = draftPubs(view, mem);
  const g = makeCtx(pubs, view.targetCity ?? 7, view.keyHolder);
  const values = pubs.map((p) => playerValue(p, g, g.roundsLeft + 1));
  const out: number[][] = [];
  for (const p of pubs) {
    const freq = mem ? roleFrequency(mem, p.id) : {};
    out[p.id] = ROLE_IDS.map((r) => {
      const est = estimateRole(p, r, g, { others: pubs, values, kappa: 0.5 });
      let u = est.value;
      if (r === 'mistwalker') u += 0.5; // 安全 + 干扰
      if (r === 'broker') u += 0.2;
      u += 0.8 * (freq[r] ?? 0);
      return u;
    });
  }
  return out;
}

interface Ctx {
  n: number;
  me: PlayerId;
  pool: RoleId[];
  pickOrder: PlayerId[];
  pickedCount: number;
  fixed: (RoleId | null)[];
  reserved: Set<RoleId>;
  seen: Set<RoleId> | null;
  myIdx: number;
  fdSeen: RoleId | null;
  minOrder: number;
  prefs: number[][];
  temp: number;
  eps: number;
}

function pickProb(c: Ctx, p: PlayerId, r: RoleId, avail: RoleId[]): number {
  const u = c.prefs[p];
  if (!u) return 1 / avail.length;
  let m = -Infinity;
  for (const a of avail) m = Math.max(m, u[RIDX[a]]);
  let z = 0;
  for (const a of avail) z += Math.exp((u[RIDX[a]] - m) / c.temp);
  const soft = Math.exp((u[RIDX[r]] - m) / c.temp) / z;
  return (1 - c.eps) * soft + c.eps / avail.length;
}

function enumerate(c: Ctx, useSeen: boolean, useOrder: boolean): World[] {
  const worlds: World[] = [];
  const roles: (RoleId | null)[] = new Array(c.n).fill(null);
  const seen = useSeen ? c.seen : null;

  const fdCands = c.fdSeen
    ? [c.fdSeen]
    : c.pool.filter((r) => !c.reserved.has(r) && !(seen && seen.has(r)));

  const rec = (k: number, avail: RoleId[], w: number, fd: RoleId) => {
    // 在我的位置检查可选集合是否与观测一致
    if (seen && k === c.myIdx) {
      if (avail.length !== seen.size) return;
      for (const a of avail) if (!seen.has(a)) return;
    }
    if (k === c.pickedCount) {
      worlds.push({ roles: roles.slice(), faceDown: fd, weight: w });
      return;
    }
    const p = c.pickOrder[k];
    const f = c.fixed[p];
    if (f) {
      if (!avail.includes(f)) return;
      const pw = p === c.me ? 1 : pickProb(c, p, f, avail);
      roles[p] = f;
      rec(
        k + 1,
        avail.filter((a) => a !== f),
        w * pw,
        fd,
      );
      roles[p] = null;
      return;
    }
    for (const r of avail) {
      if (c.reserved.has(r)) continue;
      if (useOrder && ROLE_ORDER[r] < c.minOrder) continue;
      if (seen && c.myIdx >= 0) {
        if (k < c.myIdx && seen.has(r)) continue;
        if (k > c.myIdx && !seen.has(r)) continue;
      }
      roles[p] = r;
      rec(
        k + 1,
        avail.filter((a) => a !== r),
        w * pickProb(c, p, r, avail),
        fd,
      );
      roles[p] = null;
    }
  };
  for (const fd of fdCands) {
    rec(
      0,
      c.pool.filter((r) => r !== fd),
      1,
      fd,
    );
  }
  return worlds;
}

export function computeBelief(view: PlayerView, mem: BotMemory | null, opts: BeliefOptions = {}): Belief {
  const n = view.opponents.length + 1;
  const me = view.me;
  const vd = view.draft;
  const faceUp = new Set(vd.faceUpRemoved);
  const pool = ROLE_IDS.filter((r) => !faceUp.has(r));
  const pickedCount = view.phase === 'draft' ? vd.pickIndex : vd.pickOrder.length;
  const fixed: (RoleId | null)[] = new Array(n).fill(null);
  if (view.self.role) fixed[me] = view.self.role;
  for (const o of view.opponents) if (o.revealedRole) fixed[o.id] = o.revealedRole;
  const reserved = new Set<RoleId>();
  for (const r of fixed) if (r) reserved.add(r);
  const seenArr = vd.available ?? vd.seenAtPick ?? mem?.draftSeen[view.round]?.available ?? null;
  const myIdx = vd.pickOrder.indexOf(me);
  const minOrder = view.phase === 'action' ? (view.turn ? view.callIndex + 1 : view.callIndex) : 0;
  const temp = opts.temp ?? 0.6;
  const eps = opts.epsilon ?? 0.2;
  const prefs = opts.uniform
    ? Array.from({ length: n }, () => ROLE_IDS.map(() => 0))
    : (opts.prefs ?? computePrefs(view, mem));

  const c: Ctx = {
    n,
    me,
    pool,
    pickOrder: vd.pickOrder,
    pickedCount,
    fixed,
    reserved,
    seen: seenArr ? new Set(seenArr) : null,
    myIdx,
    fdSeen: vd.faceDownSeen[0] ?? null,
    minOrder,
    prefs,
    temp,
    eps,
  };

  let relaxed = 0;
  let worlds = enumerate(c, true, true);
  if (worlds.length === 0) {
    relaxed = 1;
    worlds = enumerate(c, false, true);
  }
  if (worlds.length === 0) {
    relaxed = 2;
    worlds = enumerate(c, false, false);
  }

  let total = 0;
  for (const w of worlds) total += w.weight;
  const probs: Record<PlayerId, Partial<Record<RoleId, number>>> = {};
  const holder = {} as Record<RoleId, Record<number, number>>;
  for (const r of ROLE_IDS) holder[r] = { [NOBODY]: 0 };
  for (const o of view.opponents) {
    const idx = vd.pickOrder.indexOf(o.id);
    if (idx >= 0 && idx < pickedCount) probs[o.id] = {};
  }
  if (total > 0) {
    for (const w of worlds) {
      const pw = w.weight / total;
      const held = new Set<RoleId>();
      for (let p = 0; p < n; p++) {
        const r = w.roles[p];
        if (!r) continue;
        held.add(r);
        if (p !== me && probs[p]) probs[p][r] = (probs[p][r] ?? 0) + pw;
        holder[r][p] = (holder[r][p] ?? 0) + pw;
      }
      for (const r of ROLE_IDS) if (!held.has(r)) holder[r][NOBODY] += pw;
    }
  }
  return { me, probs, holder, worlds, total, prefs, pool, pickedCount, pickOrder: vd.pickOrder, temp, epsilon: eps, relaxed };
}

/** 角色 r 被某名对手持有的概率。 */
export function heldByOpponent(b: Belief, r: RoleId): number {
  let s = 0;
  for (const k of Object.keys(b.holder[r])) {
    const p = +k;
    if (p !== NOBODY && p !== b.me) s += b.holder[r][p];
  }
  return s;
}

/** 对手 p 最可能的角色。 */
export function mostLikelyRole(b: Belief, p: PlayerId): { role: RoleId; prob: number } | null {
  const pr = b.probs[p];
  if (!pr) return null;
  let best: RoleId | null = null;
  let bp = -1;
  for (const r of Object.keys(pr) as RoleId[]) {
    if (pr[r]! > bp) {
      bp = pr[r]!;
      best = r;
    }
  }
  return best ? { role: best, prob: bp } : null;
}

export interface SampledWorld {
  roles: (RoleId | null)[];
  faceDown: RoleId[];
  /** 选角阶段仍可选的角色（按尚未选的人顺序之前的状态）。 */
  available: RoleId[];
}

/**
 * 按后验抽一个世界。forward=true 时，尚未选角的玩家按偏好模型继续选完（myPick 为我的选择）。
 */
export function sampleWorld(b: Belief, rng: Rng, forward = false, myPick?: RoleId): SampledWorld {
  const roles: (RoleId | null)[] = new Array(b.pickOrder.length).fill(null);
  let fd: RoleId;
  if (b.worlds.length === 0) {
    fd = b.pool[0];
  } else {
    const i = weightedIndex(
      rng,
      b.worlds.map((w) => w.weight),
    );
    const w = b.worlds[i];
    for (let p = 0; p < w.roles.length; p++) roles[p] = w.roles[p];
    fd = w.faceDown;
  }
  const used = new Set<RoleId>([fd]);
  for (const r of roles) if (r) used.add(r);
  let avail = b.pool.filter((r) => !used.has(r));
  const available = avail.slice();
  if (forward) {
    for (let k = b.pickedCount; k < b.pickOrder.length; k++) {
      const p = b.pickOrder[k];
      let r: RoleId;
      if (p === b.me && myPick && avail.includes(myPick)) r = myPick;
      else {
        const u = b.prefs[p];
        const ws = avail.map((a) => {
          const m = Math.max(...avail.map((x) => u[RIDX[x]]));
          return (1 - b.epsilon) * Math.exp((u[RIDX[a]] - m) / b.temp) + b.epsilon;
        });
        r = avail[weightedIndex(rng, ws)];
      }
      roles[p] = r;
      avail = avail.filter((a) => a !== r);
    }
  }
  return { roles, faceDown: [fd, ...(forward ? avail : [])], available };
}

/**
 * 把抽样世界写入 engine.determinize 得到的状态（覆盖其均匀随机的角色分配）。
 * 只改写尚未揭示且已选角的对手、面朝下牌与可选集合，保证角色不重复。
 */
export function applyWorld(s: GameState, view: PlayerView, w: SampledWorld): void {
  const me = view.me;
  const pickedCount = view.phase === 'draft' ? view.draft.pickIndex : view.draft.pickOrder.length;
  const pickedSet = new Set(view.draft.pickOrder.slice(0, pickedCount));
  for (const o of view.opponents) {
    if (o.revealedRole || !pickedSet.has(o.id)) continue;
    const r = w.roles[o.id];
    if (r) s.players[o.id].role = r;
  }
  if (s.players[me].role === null && view.self.role) s.players[me].role = view.self.role;
  if (view.phase === 'draft') {
    if (!view.draft.faceDownSeen.length) s.draft.faceDownRemoved = [w.faceDown[0]];
    if (!view.draft.available) s.draft.available = w.available.slice().sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b]);
  } else {
    const held = new Set<RoleId>();
    for (const p of s.players) if (p.role) held.add(p.role);
    const fd: RoleId[] = view.draft.faceDownSeen.length ? [view.draft.faceDownSeen[0]] : [w.faceDown[0]];
    for (const r of ROLE_IDS) if (!held.has(r) && !fd.includes(r) && !view.draft.faceUpRemoved.includes(r)) fd.push(r);
    s.draft.faceDownRemoved = fd;
  }
}

/** 调试：检查一个状态的角色是否互不重复。 */
export function rolesConsistent(s: GameState): boolean {
  const seen = new Set<RoleId>();
  for (const p of s.players) {
    if (!p.role) continue;
    if (seen.has(p.role)) return false;
    seen.add(p.role);
  }
  return true;
}

export function roleName(r: RoleId): string {
  return ROLE_NAMES[r];
}

export const ROLE_NAMES: Record<RoleId, string> = {
  mistwalker: '雾行者',
  broker: '掮客',
  cartographer: '织图师',
  harbormaster: '港督',
  oracle: '风祭司',
  scholar: '学者',
  engineer: '营造师',
  warden: '守望官',
};
