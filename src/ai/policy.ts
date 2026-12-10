// 快速规则策略：直接在完整状态上做决定，单步代价约为一次 applyAction。
// 用途：ISMCTS 的 rollout、启发式 bot 补完自己回合的剩余步骤、random 对照之外的"弱基线"。

import type { Action, Card, GameState, PlayerId, RoleId } from '../engine/types.ts';
import { getBuildingDef } from '../engine/index.ts';
import { ROLE_SUIT, cityPoints, pubFromState, targetOf } from './evaluate.ts';
import type { Rng } from './types.ts';
import { softmaxPick } from './rng.ts';

function cost(c: Card): number {
  return getBuildingDef(c.defId).cost;
}

function suitOf(c: Card): string {
  return getBuildingDef(c.defId).suit;
}

function usableCards(s: GameState, p: PlayerId): Card[] {
  const pl = s.players[p];
  const names = new Set(pl.city.map((c) => c.defId));
  const out: Card[] = [];
  for (const c of pl.hand) {
    if (names.has(c.defId)) continue;
    names.add(c.defId);
    out.push(c);
  }
  return out;
}

/** 一张牌对玩家的建造吸引力。 */
export function cardAppeal(s: GameState, p: PlayerId, c: Card): number {
  const pl = s.players[p];
  const d = getBuildingDef(c.defId);
  let v = d.cost;
  const suits = new Set(pl.city.map(suitOf));
  if (!suits.has(d.suit) && suits.size < 5) v += 1.2;
  if (d.marvel === 'gilded_gate') v += 2;
  if (d.marvel === 'mirror_garden') v += 1.5;
  if (d.marvel === 'cloud_mint' || d.marvel === 'wind_forge') v += 1;
  if (pl.city.some((x) => x.defId === c.defId)) v -= 100;
  return v;
}

function incomeCountState(s: GameState, p: PlayerId, role: RoleId): number {
  const suit = ROLE_SUIT[role];
  if (!suit) return 0;
  let n = 0;
  for (const c of s.players[p].city) if (suitOf(c) === suit || c.defId === 'sky_lighthouse') n++;
  return n;
}

/** 便宜的角色打分（rollout 用）。 */
export function quickRoleScore(s: GameState, p: PlayerId, r: RoleId): number {
  const pl = s.players[p];
  const usable = usableCards(s, p).map(cost).sort((a, b) => a - b);
  const inc = incomeCountState(s, p, r);
  let v = 0;
  switch (r) {
    case 'mistwalker':
      v = 1.0;
      break;
    case 'broker': {
      let mg = 0;
      for (const q of s.players) if (q.id !== p) mg = Math.max(mg, q.gold);
      v = 0.4 * Math.min(3, mg);
      break;
    }
    case 'cartographer':
      v = pl.hand.length <= 1 ? 1.5 : 0.6;
      break;
    case 'harbormaster':
      v = 0.5 + 0.7 * inc;
      break;
    case 'oracle':
      v = 0.3 + 0.7 * inc + (pl.hand.length === 0 ? 0.8 : 0);
      break;
    case 'scholar':
      v = 0.6 * inc + (usable.length <= 1 ? 0.8 : 0.3);
      break;
    case 'engineer': {
      const g = pl.gold + 3;
      if (usable.length >= 2 && Math.max(1, usable[0] - 1) + Math.max(1, usable[1] - 1) <= g) v = 2.4;
      else if (usable.length >= 1) v = 0.9;
      else v = 0.3;
      break;
    }
    case 'warden': {
      v = 0.7 * inc;
      const tc = targetOf(s);
      let best = 0;
      const myPts = cityPoints(pubFromState(s, p));
      for (const q of s.players) {
        if (q.id === p || q.city.length >= tc) continue;
        const lead = cityPoints(pubFromState(s, q.id)) - myPts;
        for (const c of q.city) {
          const k = cost(c);
          if (k <= 3 && c.defId !== 'storm_bastion' && k - 1 <= pl.gold + 2) best = Math.max(best, 0.4 * k + 0.15 * lead);
        }
      }
      v += Math.max(0, best);
      break;
    }
  }
  return v;
}

const SILENCE_PRIOR: Partial<Record<RoleId, number>> = {
  broker: 0.6,
  cartographer: 0.4,
  harbormaster: 0.5,
  oracle: 0.5,
  scholar: 0.7,
  engineer: 1.2,
  warden: 0.9,
};

/**
 * 快速策略。omniscience：宣告目标时使用真实持有者的概率（0..1），
 * 模拟"对手有一定推断能力"；其余时候按先验猜测。
 */
export function fastAction(s: GameState, legal: Action[], rng: Rng, omniscience = 0.5): Action {
  if (legal.length === 1) return legal[0];
  const a0 = legal[0];
  const p = a0.player;
  const pl = s.players[p];
  switch (a0.type) {
    case 'pickRole': {
      const roles = legal.map((a) => (a as { role: RoleId }).role);
      const scores = roles.map((r) => quickRoleScore(s, p, r));
      return legal[softmaxPick(rng, scores, 0.5)];
    }
    case 'announceSilence':
    case 'announceBroker': {
      const isSil = a0.type === 'announceSilence';
      const smart = rng() < omniscience;
      const scores = legal.map((a) => {
        const r = (a as { target: RoleId }).target;
        if (smart) {
          const h = s.players.find((q) => q.role === r);
          if (!h || h.id === p) return 0;
          if (isSil) return (SILENCE_PRIOR[r] ?? 0.5) + 0.3 * incomeCountState(s, h.id, r) + 0.05 * cityPoints(pubFromState(s, h.id));
          return Math.min(3, h.gold) + 0.2;
        }
        if (s.players[p].role === r) return 0;
        return (SILENCE_PRIOR[r] ?? 0.5) * (0.5 + rng());
      });
      return legal[softmaxPick(rng, scores, 0.15)];
    }
    case 'takeGold':
    case 'drawCards': {
      const usable = usableCards(s, p);
      const t = s.turn!;
      const scholar = t.role === 'scholar' && !t.silenced;
      let draw = false;
      if (usable.length === 0) draw = true;
      else {
        const minCost = Math.min(...usable.map(cost));
        if (usable.length <= (scholar ? 2 : 1) && pl.gold >= minCost + 2) draw = true;
        if (usable.length <= 1 && pl.gold >= 5) draw = true;
      }
      if (s.deck.length === 0 && s.discard.length === 0) draw = false;
      return legal.find((a) => a.type === (draw ? 'drawCards' : 'takeGold')) ?? legal[0];
    }
    case 'keepCards': {
      const t = s.turn!;
      const drawnById = new Map(t.drawn.map((c) => [c.uid, c]));
      const isCarto = t.step === 'cartographerKeep';
      let best = legal[0];
      let bestV = -Infinity;
      for (const a of legal) {
        if (a.type !== 'keepCards') continue;
        let v = 0;
        const handNames = new Set(pl.hand.map((c) => c.defId));
        for (const uid of a.uids) {
          const c = drawnById.get(uid)!;
          const ap = cardAppeal(s, p, c);
          v += handNames.has(c.defId) ? 0.2 : 1 + 0.25 * ap;
          handNames.add(c.defId);
        }
        if (isCarto) v += Math.min(2, t.drawn.length - a.uids.length) * 0.9;
        if (v > bestV) {
          bestV = v;
          best = a;
        }
      }
      return best;
    }
    default:
      return fastMain(s, legal, rng);
  }
}

function fastMain(s: GameState, legal: Action[], rng: Rng): Action {
  const p = legal[0].player;
  const pl = s.players[p];
  const t = s.turn!;
  const builds = legal.filter((a) => a.type === 'build') as Extract<Action, { type: 'build' }>[];
  const income = legal.find((a) => a.type === 'collectIncome');
  if (builds.length) {
    let best = builds[0];
    let bv = -Infinity;
    for (const b of builds) {
      const c = pl.hand.find((x) => x.uid === b.uid)!;
      const v = cardAppeal(s, p, c);
      if (v > bv) {
        bv = v;
        best = b;
      }
    }
    // 若先收入能建更贵的牌，先收入（学者收入是牌，也先收）
    if (income && t.role !== 'scholar') {
      const bestCard = pl.hand.find((x) => x.uid === best.uid)!;
      const usable = usableCards(s, p);
      const inc = incomeCountState(s, p, t.role);
      const better = usable.some((c) => cost(c) > cost(bestCard) && cost(c) <= pl.gold + inc && !builds.some((b) => b.uid === c.uid));
      if (better) return income;
    } else if (income && t.role === 'scholar') return income;
    return best;
  }
  if (income) return income;
  const seizes = legal.filter((a) => a.type === 'wardenSeize') as Extract<Action, { type: 'wardenSeize' }>[];
  if (seizes.length) {
    const myPts = cityPoints(pubFromState(s, p));
    let best: Action | null = null;
    let bv = 0.2;
    for (const a of seizes) {
      const q = s.players[a.target];
      const c = q.city.find((x) => x.uid === a.uid)!;
      const k = cost(c);
      const lead = cityPoints(pubFromState(s, q.id)) - myPts;
      const near = q.city.length >= targetOf(s) - 1 ? 2 : 0;
      const v = k + 0.4 + 0.25 * lead + near - 0.7 * (k - 1);
      if (v > bv) {
        bv = v;
        best = a;
      }
    }
    if (best) return best;
  }
  const cd = legal.find((a) => a.type === 'cartographerDraw');
  const swaps = legal.filter((a) => a.type === 'cartographerSwap');
  if (cd || swaps.length) {
    if (cd && (pl.hand.length <= 3 || swaps.length === 0)) return cd;
    if (swaps.length) return swaps[Math.floor(rng() * swaps.length)];
  }
  const wf = legal.find((a) => a.type === 'windForge');
  if (wf && usableCards(s, p).length <= 1 && pl.gold >= 4) return wf;
  return legal.find((a) => a.type === 'endTurn') ?? legal[0];
}

/** 用快速策略把当前玩家的回合走完（直到轮到别人或阶段改变）。 */
export function finishTurn(
  s: GameState,
  p: PlayerId,
  rng: Rng,
  apply: (s: GameState, a: Action) => GameState,
  legalOf: (s: GameState, p: PlayerId) => Action[],
  maxSteps = 12,
): GameState {
  let cur = s;
  for (let i = 0; i < maxSteps; i++) {
    if (cur.phase !== 'action' || !cur.turn || cur.turn.player !== p) break;
    const legal = legalOf(cur, p);
    if (!legal.length) break;
    cur = apply(cur, fastAction(cur, legal, rng));
  }
  return cur;
}

