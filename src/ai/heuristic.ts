// 可解释的效用函数 bot（normal 难度；easy 在此基础上加噪声与短视）。
//
// 选角：角色价值模型（建造进度、经济、颜色收入、五色）+ 攻击加成 − 被雾封/被收钱/被征调风险
//       − 后手对手拿到剩余好角色的收益（阻挡），再按人设做"诈选"。
// 宣告：用信念分布估计每个目标角色落在谁手里，乘以对其伤害与针对权重。
// 回合内：在若干个确定化世界里试走每个合法动作，用快速策略补完本回合，比较相对估值。

import type { Action, GameState, PlayerId, PlayerView, RoleId } from '../engine/types.ts';
import { applyAction, determinize, getBuildingDef, getLegalActions } from '../engine/index.ts';
import {
  ROLE_ORDER,
  leaderWeights,
  makeCtx,
  playerValue,
  pubsFromView,
  relativeScore,
  stateValues,
  type ValueWeights,
} from './evaluate.ts';
import { estimateRole, type RoleEstimate } from './roleModel.ts';
import { NOBODY, computeBelief, heldByOpponent, sampleWorld, type Belief } from './belief.ts';
import { ctxStyle, targetWeight, type Style } from './personality.ts';
import { finishTurn } from './policy.ts';
import { softmaxPick } from './rng.ts';
import { updateMemory } from './memory.ts';
import { actionLabel, cardName, makeThought, pct, playerName, roleLabel } from './explain.ts';
import type { Bot, BotContext, Difficulty, Thought } from './types.ts';

export const applyState = (s: GameState, a: Action): GameState => applyAction(s, a).state;

function seedFrom(ctx: BotContext): number {
  return Math.floor(ctx.rng() * 0x7fffffff);
}

export class HeuristicBot implements Bot {
  lastThought: Thought | null = null;
  readonly difficulty: Difficulty;
  constructor(difficulty: Difficulty = 'normal') {
    this.difficulty = difficulty;
  }
  decide(view: PlayerView, legal: Action[], ctx: BotContext): Action {
    updateMemory(view, ctx.memory);
    const style = ctxStyle(ctx);
    const th = heuristicThought(view, legal, ctx, style);
    this.lastThought = th;
    return th.action;
  }
}

export function heuristicThought(view: PlayerView, legal: Action[], ctx: BotContext, style: Style): Thought {
  if (legal.length === 0) throw new Error('没有合法动作');
  if (legal.length === 1) return makeThought(legal[0], trivialText(view, legal[0]));
  const t = legal[0].type;
  if (t === 'pickRole') return decidePick(view, legal, ctx, style);
  if (t === 'announceSilence' || t === 'announceBroker') return decideAnnounce(view, legal, ctx, style);
  return decideTurn(view, legal, ctx, style);
}

function trivialText(view: PlayerView, a: Action): string {
  switch (a.type) {
    case 'pickRole':
      return `只剩${roleLabel(a.role)}，就它了`;
    case 'endTurn':
      return '没什么可做的，结束回合';
    default:
      return actionLabel(view, a);
  }
}

// ---------------------------------------------------------------- 共用

interface Board {
  me: PlayerId;
  values: number[];
  leadW: number[];
  tw: (p: PlayerId) => number;
  est: (p: PlayerId, r: RoleId) => RoleEstimate;
  target: number;
}

function makeBoard(view: PlayerView, ctx: BotContext, style: Style): Board {
  const pubs = pubsFromView(view);
  const target = view.targetCity ?? 7;
  const g = makeCtx(pubs, target, view.keyHolder);
  const values = pubs.map((p) => playerValue(p, g, g.roundsLeft + 1, p.id === view.me ? style.value : undefined));
  const leadW = leaderWeights(values);
  const cache = new Map<string, RoleEstimate>();
  return {
    me: view.me,
    values,
    leadW,
    target,
    tw: (p) => targetWeight(style, leadW[p], ctx.memory.grudges[p] ?? 0),
    est: (p, r) => {
      const k = `${p}:${r}`;
      let e = cache.get(k);
      if (!e) {
        e = estimateRole(pubs[p], r, g, {
          others: pubs,
          values,
          kappa: style.kappa,
          w: p === view.me ? style.value : undefined,
        });
        cache.set(k, e);
      }
      return e;
    },
  };
}

// ---------------------------------------------------------------- 选角

const ATTACK_ROLES: RoleId[] = ['mistwalker', 'broker', 'warden'];

interface PickEval {
  role: RoleId;
  score: number;
  base: number;
  risk: number;
  denial: number;
  notes: string[];
}

export function evaluatePicks(view: PlayerView, legal: Action[], ctx: BotContext, style: Style, belief?: Belief): PickEval[] {
  const b = belief ?? computeBelief(view, ctx.memory, { uniform: !style.smartBelief });
  const board = makeBoard(view, ctx, style);
  const me = view.me;
  const n = view.opponents.length + 1;
  const roles = legal.map((a) => (a as Extract<Action, { type: 'pickRole' }>).role);
  const meanPref: number[] = [];
  for (let p = 0; p < n; p++) meanPref[p] = b.prefs[p] ? b.prefs[p].reduce((x, y) => x + y, 0) / b.prefs[p].length : 0;
  const ridx = (r: RoleId) => ROLE_ORDER[r] - 1;
  const myVals = roles.map((r) => board.est(me, r).value);
  const myTop = roles[myVals.indexOf(Math.max(...myVals))];
  const myGold = view.self.gold;
  const maxOppGold = Math.max(0, ...view.opponents.map((o) => o.gold));
  const iAmLeader = board.leadW[me] >= Math.max(...board.leadW);

  // 被征调暴露：我城区中可被征调的最贵建筑
  let exposure = 0;
  if (view.self.city.length < board.target) {
    for (const c of view.self.city) {
      const k = getCost(c.defId);
      if (k <= 3 && c.defId !== 'storm_bastion') exposure = Math.max(exposure, k + 0.4);
    }
  }
  const pTargetMe = Math.min(0.9, board.leadW[me] / Math.max(1, n - 1));

  // 临近完成的对手
  const nearOpp = view.opponents.filter((o) => o.city.length === board.target - 1);

  const N = style.lookahead ? 40 : 0;
  const out: PickEval[] = [];
  for (const r of roles) {
    const e = board.est(me, r);
    const notes: string[] = [];
    let score = e.value;
    if (ATTACK_ROLES.includes(r)) score += style.attackBonus;
    if (r === 'mistwalker') {
      const maxTw = Math.max(...view.opponents.map((o) => board.tw(o.id)));
      score += 0.3 + 0.35 * maxTw;
    }

    // 前瞻：我选 r 后，后手如何分配剩余角色
    let pMist = 0;
    let pBroker = 0;
    let pWarden = 0;
    let oppGain = 0;
    if (N > 0) {
      for (let i = 0; i < N; i++) {
        const w = sampleWorld(b, ctx.rng, true, r);
        for (let p = 0; p < n; p++) {
          if (p === me) continue;
          const x = w.roles[p];
          if (!x) continue;
          if (x === 'mistwalker') pMist++;
          if (x === 'broker') pBroker++;
          if (x === 'warden') pWarden++;
          oppGain += (b.prefs[p][ridx(x)] - meanPref[p]) * board.tw(p);
        }
      }
      pMist /= N;
      pBroker /= N;
      pWarden /= N;
      oppGain /= N;
    } else {
      pMist = r === 'mistwalker' ? 0 : heldByOpponent(b, 'mistwalker');
      pBroker = r === 'broker' ? 0 : heldByOpponent(b, 'broker');
      pWarden = r === 'warden' ? 0 : heldByOpponent(b, 'warden');
    }

    let risk = 0;
    if (ROLE_ORDER[r] >= 2) {
      const vis = iAmLeader ? 1.4 : 1;
      const q = Math.min(0.6, (0.13 + (r === myTop ? 0.12 : 0) + (r === 'engineer' ? 0.08 : 0)) * vis);
      risk += pMist * q * Math.max(0, e.value - e.silenced);
    }
    if (ROLE_ORDER[r] >= 3) {
      const q = Math.min(0.6, 0.12 + (myGold >= maxOppGold ? 0.15 : 0) + (r === myTop ? 0.08 : 0));
      risk += pBroker * q * Math.min(3, myGold) * 0.35 * style.value.goldMul;
    }
    if (r !== 'oracle' && r !== 'warden') risk += pWarden * pTargetMe * exposure * 0.8;
    risk *= style.riskAversion;
    score -= risk;
    if (risk > 0.6) notes.push('风险');

    const denial = style.denial * style.kappa * oppGain;
    score -= denial;

    // 终局：对手差一座完成
    if (nearOpp.length && style.lookahead) {
      if (r === 'warden') {
        // 守望官钟序最后，对方若本轮建成第 7 座就无法再征调；只在对方本轮大概率建不成时有意义
        const weak = nearOpp.filter(
          (o) => (o.gold < 2 || o.handCount === 0) && o.city.some((c) => getCost(c.defId) <= 3 && c.defId !== 'storm_bastion'),
        );
        if (weak.length) {
          score += 0.8 * Math.max(...weak.map((o) => board.tw(o.id)));
          notes.push('压制将完成者');
        }
      }
    }
    // 我差一座完成：能稳妥建造的角色更好
    if (view.self.city.length === board.target - 1 && e.builds > 0) score += 0.8;

    out.push({ role: r, score, base: e.value, risk, denial, notes });
  }
  return out;
}

function getCost(defId: string): number {
  return getBuildingDef(defId).cost;
}

function decidePick(view: PlayerView, legal: Action[], ctx: BotContext, style: Style): Thought {
  const evals = evaluatePicks(view, legal, ctx, style);
  const scores = evals.map((e) => e.score);
  let idx = softmaxPick(ctx.rng, scores, style.noiseTemp);
  const order = scores.map((_, i) => i).sort((a, b) => scores[b] - scores[a]);
  let bluffed = false;
  if (order.length > 1 && idx === order[0] && ctx.rng() < style.bluffProb && scores[order[0]] - scores[order[1]] < 0.8) {
    idx = order[1];
    bluffed = true;
  }
  const e = evals[idx];
  const text = pickText(view, e, bluffed, ctx);
  return makeThought(
    legal[idx],
    text,
    evals.map((x) => ({ label: roleLabel(x.role), score: round2(x.score) })),
  );
}

function pickText(view: PlayerView, e: PickEval, bluffed: boolean, ctx: BotContext): string {
  const r = e.role;
  const name = roleLabel(r);
  if (bluffed) return `选${name}——不按常理出牌，让人猜不透`;
  if (e.notes.includes('压制将完成者')) return `选${name}：有人差一座就完工，得拆他一座`;
  const handN = view.self.hand.length;
  switch (r) {
    case 'mistwalker':
      return `选${name}：先手出击，顺手多摸一张`;
    case 'broker':
      return `选${name}：有人钱袋鼓鼓，该分我一点`;
    case 'cartographer':
      return handN <= 1 ? `选${name}：手牌见底，去翻翻新图纸` : `选${name}：挑牌换金，两头不亏`;
    case 'harbormaster':
      return `选${name}：拿下潮汐钥匙，下轮我先挑`;
    case 'oracle':
      return e.risk > 0.4 ? `选${name}：守望官盯着我，先求个庇护` : `选${name}：风祠有收益，城区也安全`;
    case 'scholar':
      return `选${name}：多看几张牌，慢慢挑好的`;
    case 'engineer':
      return `选${name}：手里有料，一回合建两座`;
    case 'warden': {
      const leaderIdx = view.opponents.slice().sort((a, b) => b.city.length - a.city.length)[0];
      return leaderIdx ? `选${name}：${playerName(view, leaderIdx.id, ctx.names)}发展太快，盯紧他` : `选${name}`;
    }
  }
}

function round2(x: number): number {
  return Math.round(x * 100) / 100;
}

// ---------------------------------------------------------------- 宣告

export function evaluateAnnounce(view: PlayerView, legal: Action[], ctx: BotContext, style: Style, belief?: Belief) {
  const b = belief ?? computeBelief(view, ctx.memory, { uniform: !style.smartBelief });
  const board = makeBoard(view, ctx, style);
  const me = view.me;
  return legal.map((a) => {
    const x = (a as { target: RoleId }).target;
    const holders = b.holder[x] ?? {};
    let v = 0;
    let bestP = -1;
    let bestPr = 0;
    for (const k of Object.keys(holders)) {
      const p = +k;
      if (p === NOBODY || p === me) continue;
      const pr = holders[p];
      if (pr > bestPr) {
        bestPr = pr;
        bestP = p;
      }
      if (a.type === 'announceSilence') {
        const e = board.est(p, x);
        v += pr * Math.max(0.1, e.value - e.silenced) * board.tw(p);
      } else {
        const gold = view.opponents.find((o) => o.id === p)?.gold ?? 0;
        v += pr * Math.min(3, gold) * (0.35 * style.value.goldMul + 0.3 * style.kappa * board.tw(p));
      }
    }
    return { action: a, role: x, score: v, guess: bestP, guessProb: bestPr };
  });
}

function decideAnnounce(view: PlayerView, legal: Action[], ctx: BotContext, style: Style): Thought {
  const evals = evaluateAnnounce(view, legal, ctx, style);
  const idx = softmaxPick(
    ctx.rng,
    evals.map((e) => e.score),
    style.noiseTemp * 0.5,
  );
  const e = evals[idx];
  return makeThought(e.action, announceText(view, e, ctx), evals.map((x) => ({ label: roleLabel(x.role), score: round2(x.score) })));
}

export function announceText(
  view: PlayerView,
  e: { action: Action; role: RoleId; guess: number; guessProb: number },
  ctx: BotContext,
): string {
  const rn = roleLabel(e.role);
  if (e.guess < 0 || e.guessProb < 0.05) return e.action.type === 'announceSilence' ? `摸不清底细，随手雾封${rn}` : `摸不清底细，随手点名${rn}`;
  const who = playerName(view, e.guess, ctx.names);
  const grudge = (ctx.memory.grudges[e.guess] ?? 0) > 1.5;
  if (e.action.type === 'announceSilence') {
    return grudge ? `${who}上次害我，我猜他拿了${rn}（${pct(e.guessProb)}），雾封它` : `我猜${who}拿了${rn}（${pct(e.guessProb)}），雾封它`;
  }
  const gold = view.opponents.find((o) => o.id === e.guess)?.gold ?? 0;
  return `${who}手里有 ${gold} 金，我猜他是${rn}（${pct(e.guessProb)}），点名收钱`;
}

// ---------------------------------------------------------------- 回合内动作

const STOCHASTIC = new Set<Action['type']>(['drawCards', 'cartographerDraw', 'cartographerSwap', 'windForge']);

export function evaluateTurnActions(view: PlayerView, legal: Action[], ctx: BotContext, style: Style, worldsN: number): number[] {
  const me = view.me;
  const totals = new Array<number>(legal.length).fill(0);
  const counts = new Array<number>(legal.length).fill(0);
  const wfun = (p: PlayerId): ValueWeights | undefined => (p === me ? style.value : undefined);
  for (let k = 0; k < worldsN; k++) {
    const world = determinize(view, seedFrom(ctx));
    const v0 = stateValues(world, (p) => wfun(p) ?? { goldMul: 1, tempo: 0.4 });
    const lw = leaderWeights(v0);
    const tw = (p: PlayerId) => targetWeight(style, lw[p], ctx.memory.grudges[p] ?? 0);
    for (let i = 0; i < legal.length; i++) {
      const a = legal[i];
      if (k > 0 && !STOCHASTIC.has(a.type) && legal[0].type !== 'takeGold') continue;
      let s1: GameState;
      try {
        s1 = applyState(world, a);
      } catch {
        continue;
      }
      const s2 = finishTurn(s1, me, ctx.rng, applyState, getLegalActions);
      const vals = stateValues(s2, (p) => wfun(p) ?? { goldMul: 1, tempo: 0.4 }, me);
      totals[i] += relativeScore(vals, me, style.kappa, tw);
      counts[i]++;
    }
  }
  return totals.map((t, i) => (counts[i] ? t / counts[i] : -1e9));
}

function decideTurn(view: PlayerView, legal: Action[], ctx: BotContext, style: Style): Thought {
  const step = legal[0].type;
  const worldsN = step === 'takeGold' || step === 'drawCards' ? 4 : legal.some((a) => STOCHASTIC.has(a.type)) ? 3 : 1;
  const scores = evaluateTurnActions(view, legal, ctx, style, worldsN);
  const idx = softmaxPick(ctx.rng, scores, style.noiseTemp);
  const a = legal[idx];
  return makeThought(
    a,
    turnText(view, a, scores, legal, ctx),
    legal.map((x, i) => ({ label: actionLabel(view, x, ctx.names), score: round2(scores[i]) })),
  );
}

function turnText(view: PlayerView, a: Action, _scores: number[], _legal: Action[], ctx: BotContext): string {
  const self = view.self;
  const names = new Set(self.city.map((c) => c.defId));
  const usable = self.hand.filter((c) => !names.has(c.defId));
  switch (a.type) {
    case 'takeGold': {
      const need = usable.map((c) => getCost(c.defId)).filter((k) => k > self.gold);
      return need.length ? `拿金币：手里的牌还差 ${Math.min(...need) - self.gold} 金` : '拿金币：攒钱备着大工程';
    }
    case 'drawCards':
      return usable.length === 0 ? '抽牌：手里没有能建的了' : '抽牌：钱够了，缺好图纸';
    case 'keepCards':
      return actionLabel(view, a, ctx.names);
    case 'build': {
      const c = self.hand.find((x) => x.uid === a.uid);
      if (!c) return '建造';
      const d = getBuildingDef(c.defId);
      const suits = new Set(self.city.map((x) => getBuildingDef(x.defId).suit));
      if (d.suit === 'marvel') return `建奇观${d.name}`;
      if (!suits.has(d.suit)) return `建${d.name}：补上新颜色`;
      if (self.city.length + 1 >= (view.targetCity ?? 7)) return `建${d.name}：城区完工！`;
      return `建${d.name}（${d.cost} 金）`;
    }
    case 'collectIncome':
      return '收取颜色收入';
    case 'wardenSeize': {
      const who = playerName(view, a.target, ctx.names);
      const o = view.opponents.find((x) => x.id === a.target);
      const c = o?.city.find((x) => x.uid === a.uid);
      const cn = c ? cardName(c.defId) : '建筑';
      if ((ctx.memory.grudges[a.target] ?? 0) > 1.5) return `${who}之前招惹我，征调他的${cn}`;
      if (o && o.city.length >= (view.targetCity ?? 7) - 1) return `${who}差一座就完工，拆掉他的${cn}`;
      return `征调${who}的${cn}，压一压领先者`;
    }
    case 'cartographerDraw':
      return '织图：抽三张挑着留';
    case 'cartographerSwap':
      return `跟${playerName(view, a.target, ctx.names)}换一张手牌碰碰运气`;
    case 'windForge':
      return '开风之熔炉，花 2 金换 3 张牌';
    case 'endTurn':
      return usable.length ? '这回合到此为止，留着金币' : '没有可建的，结束回合';
    default:
      return actionLabel(view, a, ctx.names);
  }
}

