// 角色价值模型：在公开信息上粗略模拟"某玩家持有某角色时的一回合"，估计收益。
// 用于：选角评分、对手选角偏好（信念推断的似然）、雾封/掮客的伤害估计。

import type { RoleId } from '../engine/types.ts';
import {
  DEFAULT_WEIGHTS,
  PHANTOM,
  ROLE_ORDER,
  ROLE_SUIT,
  playerValue,
  type GameCtx,
  type PubPlayer,
  type SCard,
  type ValueWeights,
} from './evaluate.ts';

const PHANTOM_GOOD: SCard = { defId: '?', cost: 3.3, suit: '?' };

export interface RoleEstimate {
  /** 持有该角色、正常行动的收益（分数当量）。 */
  value: number;
  /** 被雾封时的收益。value - silenced 即能力价值。 */
  silenced: number;
  /** 预计建造数。 */
  builds: number;
  /** 预计征调收益（仅守望官）。 */
  seize: number;
}

export interface RoleModelOpts {
  w?: ValueWeights;
  kappa?: number;
  /** 各玩家估值（按 id），用于守望官选择征调对象。 */
  values?: number[];
  others?: PubPlayer[];
}

function clonePub(p: PubPlayer): PubPlayer {
  return { ...p, hand: p.hand.slice(), city: p.city.slice() };
}

function incomeCount(p: PubPlayer, role: RoleId): number {
  const suit = ROLE_SUIT[role];
  if (!suit) return 0;
  let n = 0;
  for (const c of p.city) if (c.suit === suit || c.marvel === 'sky_lighthouse') n++;
  return n;
}

function hasMarvel(p: PubPlayer, m: string): boolean {
  return p.city.some((c) => c.marvel === m);
}

/** 贪心建造：每次选使估值最高的可负担手牌。 */
function greedyBuild(q: PubPlayer, g: GameCtx, turnsAfter: number, w: ValueWeights, count: number, discount: number): number {
  let built = 0;
  for (let b = 0; b < count; b++) {
    const names = new Set(q.city.map((c) => c.defId));
    let bestIdx = -1;
    let bestVal = playerValue(q, g, turnsAfter, w);
    for (let i = 0; i < q.hand.length; i++) {
      const c = q.hand[i];
      if (c.defId !== '?' && names.has(c.defId)) continue;
      const cost = Math.max(1, Math.round(c.cost) - discount);
      if (cost > q.gold) continue;
      const t: PubPlayer = {
        ...q,
        gold: q.gold - cost,
        hand: q.hand.filter((_, j) => j !== i),
        city: [...q.city, c.defId === '?' ? { ...c, cost: Math.min(Math.round(c.cost), q.gold + discount) } : c],
      };
      const v = playerValue(t, g, turnsAfter, w);
      if (v > bestVal) {
        bestVal = v;
        bestIdx = i;
      }
    }
    if (bestIdx < 0) break;
    const c = q.hand[bestIdx];
    const cost = Math.max(1, Math.round(c.cost) - discount);
    q.gold -= cost;
    q.hand.splice(bestIdx, 1);
    q.city.push(c);
    built++;
  }
  return built;
}

function runTurn(
  p: PubPlayer,
  role: RoleId,
  g: GameCtx,
  silenced: boolean,
  basic: 'gold' | 'draw',
  w: ValueWeights,
  opts: RoleModelOpts,
): { q: PubPlayer; extra: number; builds: number; seize: number } {
  const q = clonePub(p);
  let extra = 0;
  let seize = 0;
  const order = ROLE_ORDER[role];
  if (order <= 3 && hasMarvel(q, 'echo_bell')) q.gold += 1;
  if (role === 'mistwalker') q.hand.push(PHANTOM);

  if (basic === 'gold') q.gold += hasMarvel(q, 'cloud_mint') ? 3 : 2;
  else {
    const extraDraw = hasMarvel(q, 'star_archive');
    if (role === 'scholar' && !silenced) {
      q.hand.push(PHANTOM_GOOD, extraDraw ? PHANTOM_GOOD : PHANTOM);
    } else q.hand.push(extraDraw ? { ...PHANTOM_GOOD, cost: 3.6 } : PHANTOM_GOOD);
  }

  if (!silenced) {
    if (role === 'cartographer') {
      const usable = q.hand.length;
      if (usable < 3) {
        q.hand.push(PHANTOM_GOOD, PHANTOM);
        q.gold += 1;
      } else {
        q.hand.push(PHANTOM_GOOD);
        q.gold += 2;
      }
    }
    if (role === 'oracle' && q.hand.length === 0) q.hand.push(PHANTOM);
    if (role === 'engineer') q.gold += 1;
    const inc = incomeCount(q, role);
    if (role === 'scholar') for (let i = 0; i < inc; i++) q.hand.push(PHANTOM);
    else q.gold += inc;
  }

  const isEng = role === 'engineer' && !silenced;
  const turnsAfter = g.roundsLeft;
  const builds = greedyBuild(q, g, turnsAfter, w, isEng ? 2 : 1, isEng ? 1 : 0);

  // 建造后的颜色收入增量（先建后收）
  if (!silenced && builds > 0) {
    const suit = ROLE_SUIT[role];
    if (suit) {
      // 未知牌按 1/4 概率同色计
      let add = 0;
      for (const c of q.city.slice(q.city.length - builds)) add += c.suit === suit ? 1 : c.suit === '?' ? 0.25 : 0;
      add = Math.round(add);
      if (role === 'scholar') for (let i = 0; i < add; i++) q.hand.push(PHANTOM);
      else q.gold += add;
    }
  }

  if (role === 'harbormaster' && g.roundsLeft > 0) extra += 0.35;

  if (role === 'warden' && !silenced && opts.others && opts.values) {
    const kappa = opts.kappa ?? 0.5;
    const vals = opts.values;
    const mean = vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length);
    for (const o of opts.others) {
      if (o.id === p.id || o.city.length >= g.target) continue;
      const lw = Math.max(0.3, 1 + (vals[o.id] - mean) / 4);
      for (const c of o.city) {
        if (c.cost > 3 || c.marvel === 'storm_bastion') continue;
        const pay = c.cost - 1;
        if (pay > q.gold) continue;
        const gain = 0.75 * (kappa * lw * (c.cost + 0.4) - pay * 0.35);
        if (gain > seize) seize = gain;
      }
    }
    extra += seize;
  }

  if (role === 'broker' && !silenced && opts.others) {
    const golds = opts.others.filter((o) => o.id !== p.id).map((o) => o.gold).sort((a, b) => b - a);
    const est = 0.5 * Math.min(4, golds[0] ?? 0) + 0.25 * Math.min(4, golds[1] ?? 0);
    q.gold += est;
  }

  return { q, extra, builds, seize };
}

export function estimateRole(p: PubPlayer, role: RoleId, g: GameCtx, opts: RoleModelOpts = {}): RoleEstimate {
  const w = opts.w ?? DEFAULT_WEIGHTS;
  const before = playerValue(p, g, g.roundsLeft + 1, w);
  let best = -Infinity;
  let bestSil = -Infinity;
  let builds = 0;
  let seize = 0;
  for (const basic of ['gold', 'draw'] as const) {
    const r = runTurn(p, role, g, false, basic, w, opts);
    const v = playerValue(r.q, g, g.roundsLeft, w) + r.extra - before;
    if (v > best) {
      best = v;
      builds = r.builds;
      seize = r.seize;
    }
    if (role !== 'mistwalker') {
      const rs = runTurn(p, role, g, true, basic, w, opts);
      const vs = playerValue(rs.q, g, g.roundsLeft, w) + rs.extra - before;
      if (vs > bestSil) bestSil = vs;
    }
  }
  if (role === 'mistwalker') bestSil = best;
  return { value: best, silenced: bestSil, builds, seize };
}

/** 一名玩家对全部角色的估计。 */
export function estimateAllRoles(
  p: PubPlayer,
  roles: readonly RoleId[],
  g: GameCtx,
  opts: RoleModelOpts = {},
): Record<RoleId, RoleEstimate> {
  const out = {} as Record<RoleId, RoleEstimate>;
  for (const r of roles) out[r] = estimateRole(p, r, g, opts);
  return out;
}
