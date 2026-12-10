// 局面估值：把一名玩家的城区、金币、手牌换算成"预期终局分数当量"。
// 同时用于启发式 bot 的动作比较、ISMCTS 叶节点截断和角色推断的偏好模型。

import type { Card, GameState, MarvelId, PlayerId, PlayerView, RoleId, Suit } from '../engine/types.ts';
import { getBuildingDef, scoreGame } from '../engine/index.ts';

export const ROLE_IDS: RoleId[] = [
  'mistwalker',
  'broker',
  'cartographer',
  'harbormaster',
  'oracle',
  'scholar',
  'engineer',
  'warden',
];

export const ROLE_ORDER: Record<RoleId, number> = {
  mistwalker: 1,
  broker: 2,
  cartographer: 3,
  harbormaster: 4,
  oracle: 5,
  scholar: 6,
  engineer: 7,
  warden: 8,
};

export const ROLE_SUIT: Partial<Record<RoleId, Suit>> = {
  harbormaster: 'trade',
  oracle: 'shrine',
  scholar: 'academy',
  warden: 'guard',
};

/** 简化后的牌：只保留估值需要的字段。defId 为 '?' 表示未知牌（对手手牌）。 */
export interface SCard {
  defId: string;
  cost: number;
  suit: Suit | '?';
  marvel?: MarvelId;
}

const cardCache = new Map<string, SCard>();

export function sc(card: Card): SCard {
  let c = cardCache.get(card.defId);
  if (!c) {
    const d = getBuildingDef(card.defId);
    c = { defId: d.id, cost: d.cost, suit: d.suit, marvel: d.marvel };
    cardCache.set(card.defId, c);
  }
  return c;
}

/** 未知手牌的期望牌：牌堆平均费用约 2.9。 */
export const PHANTOM: SCard = { defId: '?', cost: 3, suit: '?' };

export interface PubPlayer {
  id: PlayerId;
  gold: number;
  hand: SCard[];
  handKnown: boolean;
  city: SCard[];
  completedOrder: number | null;
}

export interface GameCtx {
  target: number;
  maxCity: number;
  /** 本轮之后预计还有几轮。 */
  roundsLeft: number;
  playerCount: number;
  keyHolder: PlayerId;
}

export interface ValueWeights {
  /** 闲置金币价值倍率（贪婪）。 */
  goldMul: number;
  /** 节奏价值：每座建筑的额外价值。 */
  tempo: number;
  /** 手牌/金币估值模型版本（默认 2）。 */
  model?: 1 | 2;
  /** 未来收入相对现金的折扣（v2）。 */
  futureGold?: number;
}

export const DEFAULT_WEIGHTS: ValueWeights = { goldMul: 1, tempo: 0.4 };

export function estimateRoundsLeft(maxCity: number, target: number): number {
  if (maxCity >= target) return 0;
  return Math.max(0.8, (target - maxCity) * 1.1 - 0.3);
}

export function makeCtx(players: PubPlayer[], target: number, keyHolder: PlayerId): GameCtx {
  let maxCity = 0;
  for (const p of players) maxCity = Math.max(maxCity, p.city.length);
  return {
    target,
    maxCity,
    roundsLeft: estimateRoundsLeft(maxCity, target),
    playerCount: players.length,
    keyHolder,
  };
}

export function pubFromState(s: GameState, p: PlayerId): PubPlayer {
  const pl = s.players[p];
  return {
    id: p,
    gold: pl.gold,
    hand: pl.hand.map(sc),
    handKnown: true,
    city: pl.city.map(sc),
    completedOrder: pl.completedOrder,
  };
}

/** 从视图构造全部玩家的公开信息（自己的手牌已知，对手手牌用期望牌代替）。按 id 下标排列。 */
export function pubsFromView(view: PlayerView): PubPlayer[] {
  const out: PubPlayer[] = [];
  out[view.me] = {
    id: view.me,
    gold: view.self.gold,
    hand: view.self.hand.map(sc),
    handKnown: true,
    city: view.self.city.map(sc),
    completedOrder: view.self.completedOrder,
  };
  for (const o of view.opponents) {
    out[o.id] = {
      id: o.id,
      gold: o.gold,
      hand: Array.from({ length: o.handCount }, () => PHANTOM),
      handKnown: false,
      city: o.city.map(sc),
      completedOrder: o.completedOrder,
    };
  }
  return out;
}

export function targetOf(s: { config: { targetCity?: number } }): number {
  return s.config.targetCity ?? 7;
}

// ---------------- 单人估值 ----------------

const FIVE_PARTIAL = [0, 0, 0.08, 0.22, 0.5, 1];

export function citySuits(city: SCard[]): { suits: Set<string>; k: number } {
  const suits = new Set<string>();
  let lighthouse = false;
  for (const c of city) {
    if (c.marvel === 'sky_lighthouse') lighthouse = true;
    else suits.add(c.suit);
  }
  let k = suits.size;
  if (lighthouse && k < 5) k += 1;
  return { suits, k };
}

/** 城区当前计分（不含完成奖励）。 */
export function cityPoints(p: PubPlayer): number {
  let pts = 0;
  let cheap = 0;
  for (const c of p.city) {
    pts += c.cost;
    if (c.cost <= 2) cheap++;
  }
  for (const c of p.city) {
    switch (c.marvel) {
      case 'gilded_gate':
        pts += 2;
        break;
      case 'mirror_garden':
      case 'storm_bastion':
      case 'tide_observatory':
        pts += 1;
        break;
      case 'drift_dock':
        pts += cheap;
        break;
      case 'sunken_vault':
        pts += Math.min(3, Math.floor(p.gold / 3));
        break;
    }
  }
  const { k } = citySuits(p.city);
  if (k >= 5) pts += 3;
  return pts;
}

function marvelStaticBonus(c: SCard): number {
  switch (c.marvel) {
    case 'gilded_gate':
      return 2;
    case 'mirror_garden':
      return 1.6;
    case 'storm_bastion':
    case 'tide_observatory':
      return 1;
    case 'drift_dock':
      return 2;
    case 'sunken_vault':
      return 1.2;
    default:
      return 0;
  }
}

function marvelOngoing(m: MarvelId | undefined, turns: number): number {
  switch (m) {
    case 'cloud_mint':
      return 0.45 * turns;
    case 'star_archive':
      return 0.45 * turns;
    case 'wind_forge':
      return 0.45 * turns;
    case 'echo_bell':
      return 0.2 * turns;
    case 'wanderer_inn':
      return 0.12 * turns;
    case 'storm_bastion':
      return 0.3;
    case 'tide_observatory':
      return 0.05 * turns;
    default:
      return 0;
  }
}

/**
 * 玩家估值（分数当量）。
 * turnsLeft：该玩家还能进行的回合数（含当前未完成回合）。
 */
export function playerValue(p: PubPlayer, g: GameCtx, turnsLeft: number, w: ValueWeights = DEFAULT_WEIGHTS): number {
  const n = p.city.length;
  let v = cityPoints(p);
  const { suits, k } = citySuits(p.city);

  // 完成奖励
  if (p.completedOrder === 1) v += 4;
  else if (p.completedOrder) v += 2;
  else if (n === g.target - 1 && turnsLeft >= 1) v += 1.2;

  // 节奏
  v += w.tempo * n * Math.min(1, g.roundsLeft / 2);

  // 可建造槽位
  let slots = Math.max(0, g.target - n);
  slots = Math.min(slots, Math.ceil(turnsLeft * 1.15));
  if (n >= g.target && turnsLeft >= 1) slots = 1;

  // 五色潜力
  if (k < 5 && slots >= 5 - k) v += 3 * FIVE_PARTIAL[k] * Math.min(1, slots / (5 - k + 1));

  // 手牌 + 金币
  const names = new Set<string>();
  for (const c of p.city) names.add(c.defId);
  const usable: SCard[] = [];
  let junk = 0;
  for (const c of p.hand) {
    if (c.defId !== '?' && names.has(c.defId)) {
      junk++;
      continue;
    }
    if (c.defId !== '?') names.add(c.defId);
    usable.push(c);
  }
  const cardScore = (c: SCard) => c.cost + marvelStaticBonus(c) + (c.suit !== '?' && !suits.has(c.suit) ? 0.8 : 0);
  usable.sort((a, b) => cardScore(b) - cardScore(a));
  const cands = usable.slice(0, slots);
  junk += usable.length - cands.length;
  cands.sort((a, b) => b.cost - a.cost);
  const newSuitSet = new Set(suits);
  const suitBonus = (c: SCard): number => {
    if (c.suit === '?') return 0.12;
    if (k < 5 && !newSuitSet.has(c.suit)) {
      newSuitSet.add(c.suit);
      return 0.35;
    }
    return 0;
  };
  if ((w.model ?? 2) === 1) {
    // v1：只按现有金币分配
    let rem = p.gold;
    const unfundedFeas = Math.min(1, turnsLeft / 2);
    for (const c of cands) {
      const f = Math.min(1, rem / c.cost);
      rem -= f * c.cost;
      const bv = c.cost + marvelStaticBonus(c);
      let worth = bv * (0.35 * unfundedFeas * (1 - f) + 0.8 * f) + 0.3 + suitBonus(c);
      if (c.marvel) worth += 0.5 * marvelOngoing(c.marvel, Math.max(0, turnsLeft - 1));
      v += worth;
    }
    v += junk * (turnsLeft >= 1 ? 0.08 : 0);
    v += rem * 0.35 * Math.min(1, turnsLeft / 1.5) * w.goldMul;
  } else {
    // v2：现有金币 + 未来收入预算。未来回合若要补牌就少拿钱，所以手牌越少，未来金币预算越低。
    const futureTurns = Math.max(0, turnsLeft - 1);
    const rate = (p.city.some((c) => c.marvel === 'cloud_mint') ? 2.9 : 2.0) + 0.25 * Math.min(4, n);
    const needCards = Math.max(0, slots - cands.length);
    const drawTurns = Math.min(futureTurns, needCards * 0.8);
    let fut = (futureTurns - drawTurns) * rate;
    let rem = p.gold;
    const FUT = w.futureGold ?? 0.6;
    for (const c of cands) {
      let need = c.cost;
      const useReal = Math.min(rem, need);
      rem -= useReal;
      need -= useReal;
      const useFut = Math.min(fut, need);
      fut -= useFut;
      const f = (useReal + FUT * useFut) / c.cost;
      const bv = c.cost + marvelStaticBonus(c);
      let worth = 0.8 * bv * f + 0.15 + suitBonus(c) * f;
      if (c.marvel) worth += 0.5 * f * marvelOngoing(c.marvel, Math.max(0, turnsLeft - 1));
      v += worth;
    }
    v += junk * (turnsLeft >= 1 ? 0.08 : 0);
    v += rem * 0.3 * Math.min(1, turnsLeft / 1.5) * w.goldMul;
  }

  // 城区中的奇观持续效果
  for (const c of p.city) if (c.marvel) v += marvelOngoing(c.marvel, Math.max(0, turnsLeft - 1));

  if (g.keyHolder === p.id && g.roundsLeft > 0) v += 0.3;
  return v;
}

// ---------------- 整局估值 ----------------

/** 玩家在当前轮是否已经行动完毕。 */
export function hasActed(s: GameState, p: PlayerId): boolean {
  if (s.phase !== 'action') return false;
  const pl = s.players[p];
  if (!pl.revealed) {
    // 角色已被跳过（钟序小于当前呼叫）视为已行动
    return pl.role !== null && ROLE_ORDER[pl.role] < s.callIndex;
  }
  return !(s.turn && s.turn.player === p);
}

/** 每名玩家的估值。gameOver 时返回真实总分。 */
export function stateValues(
  s: GameState,
  weights?: (p: PlayerId) => ValueWeights,
  forceActed?: PlayerId,
): number[] {
  if (s.phase === 'gameOver') {
    const lines = scoreGame(s);
    const out: number[] = [];
    for (const l of lines) out[l.player] = l.total + (l.rank === 1 ? 0.01 : 0);
    return out;
  }
  const target = targetOf(s);
  const pubs = s.players.map((_, i) => pubFromState(s, i));
  const g = makeCtx(pubs, target, s.keyHolder);
  return pubs.map((p) => {
    const turns = g.roundsLeft + (p.id === forceActed || hasActed(s, p.id) ? 0 : 1);
    return playerValue(p, g, turns, weights ? weights(p.id) : DEFAULT_WEIGHTS);
  });
}

/** 相对得分：自己的估值减去对手（领先者加权）。 */
export function relativeScore(values: number[], me: PlayerId, kappa: number, oppWeight?: (p: PlayerId) => number): number {
  let max = -Infinity;
  let sum = 0;
  let wsum = 0;
  for (let i = 0; i < values.length; i++) {
    if (i === me) continue;
    const ow = oppWeight ? oppWeight(i) : 1;
    max = Math.max(max, values[i]);
    sum += values[i] * ow;
    wsum += ow;
  }
  const mean = wsum > 0 ? sum / wsum : 0;
  return values[me] - kappa * (0.6 * max + 0.4 * mean);
}

/** 把估值换成"胜率"向量（softmax）。终局时赢家为 1。 */
export function winVector(s: GameState, values: number[]): number[] {
  if (s.phase === 'gameOver') {
    const lines = scoreGame(s);
    const out = new Array<number>(values.length).fill(0);
    const winners = lines.filter((l) => l.rank === 1);
    for (const l of winners) out[l.player] = 1 / winners.length;
    return out;
  }
  let maxCity = 0;
  for (const p of s.players) maxCity = Math.max(maxCity, p.city.length);
  const rl = estimateRoundsLeft(maxCity, targetOf(s));
  const sigma = 1.6 + 1.3 * rl;
  const m = Math.max(...values);
  const ex = values.map((v) => Math.exp((v - m) / sigma));
  const z = ex.reduce((a, b) => a + b, 0);
  return ex.map((e) => e / z);
}

/** 公开局面下的领先程度：每名玩家相对平均的估值差（用于选择针对对象）。 */
export function leaderWeights(values: number[]): number[] {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const max = Math.max(...values);
  return values.map((v) => {
    const lead = (v - mean) / 4;
    return Math.max(0.3, 1 + lead + (v === max ? 0.3 : 0));
  });
}
