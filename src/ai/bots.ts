// bot 实现与工厂：random（对照）、easy/normal（启发式）、hard/master（启发式先验 + ISMCTS）。

import type { Action, PlayerView } from '../engine/types.ts';
import type { Persona } from '../content/types.ts';
import { computeBelief } from './belief.ts';
import { actionLabel, makeThought, pct } from './explain.ts';
import { HeuristicBot, heuristicThought } from './heuristic.ts';
import { ismcts } from './ismcts.ts';
import { updateMemory } from './memory.ts';
import { ctxStyle } from './personality.ts';
import type { Bot, BotContext, Difficulty, Thought } from './types.ts';

export const DEFAULT_BUDGET_MS: Record<Difficulty, number> = { easy: 0, normal: 0, hard: 150, master: 550 };

export class RandomBot implements Bot {
  readonly difficulty: Difficulty = 'easy';
  lastThought: Thought | null = null;
  decide(_view: PlayerView, legal: Action[], ctx: BotContext): Action {
    const a = legal[Math.floor(ctx.rng() * legal.length)];
    this.lastThought = makeThought(a, '随便走一步');
    return a;
  }
}

/** 搜索调参（无头模拟做对比实验用）。 */
export interface SearchTuning {
  /** 哪些决策使用搜索。 */
  searchPick: boolean;
  searchAnnounce: boolean;
  searchTurn: boolean;
  depthHard: number;
  depthMaster: number;
  c: number;
  priorWeightHard: number;
  priorWeightMaster: number;
  omniscience: number;
  extraRoundsPick: number;
  turnShare: number;
}

export const SEARCH_TUNING: SearchTuning = {
  searchPick: true,
  searchAnnounce: true,
  searchTurn: true,
  depthHard: 2,
  depthMaster: 3,
  c: 0.45,
  priorWeightHard: 0.2,
  priorWeightMaster: 0.12,
  omniscience: 0.35,
  extraRoundsPick: 0,
  turnShare: 0.4,
};

export function setSearchTuning(t: Partial<SearchTuning>): void {
  Object.assign(SEARCH_TUNING, t);
}

export class SearchBot implements Bot {
  readonly difficulty: Difficulty;
  lastThought: Thought | null = null;
  constructor(difficulty: Difficulty) {
    this.difficulty = difficulty;
  }

  decide(view: PlayerView, legal: Action[], ctx: BotContext): Action {
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    updateMemory(view, ctx.memory);
    const style = ctxStyle(ctx);
    const h = heuristicThought(view, legal, ctx, style);
    const type = legal[0].type;
    // 保留牌是局部最优问题，启发式足够；只有一个选择时也不搜索
    const T = SEARCH_TUNING;
    const isAnn = type === 'announceSilence' || type === 'announceBroker';
    const searchable =
      legal.length > 1 &&
      type !== 'keepCards' &&
      (type === 'pickRole' ? T.searchPick : isAnn ? T.searchAnnounce : T.searchTurn);
    if (!searchable) {
      this.lastThought = h;
      return h.action;
    }
    const master = ctx.difficulty === 'master';
    const budget = ctx.timeBudgetMs ?? DEFAULT_BUDGET_MS[ctx.difficulty] ?? 150;
    // 选角是最关键的决策，给更多预算；回合内小决策用较少预算
    const share = type === 'pickRole' ? 1 : isAnn ? 0.8 : T.turnShare;
    const belief = computeBelief(view, ctx.memory, {});
    // 预算按整步计：扣除启发式与信念推断已用时间，保证主线程单步不超过预算
    const used = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
    // 启发式分数 -> 先验（0..1）
    const hs = h.scores?.map((x) => x.score) ?? legal.map(() => 0);
    const lo = Math.min(...hs);
    const hi = Math.max(...hs);
    const prior = hs.map((x) => (hi > lo ? (x - lo) / (hi - lo) : 0.5));
    const res = ismcts(view, legal, belief, ctx.rng, {
      timeMs: Math.max(5, budget * share - used),
      maxIterations: ctx.iterationBudget ? Math.max(8, Math.round(ctx.iterationBudget * share)) : undefined,
      maxDepth: master ? T.depthMaster : T.depthHard,
      c: T.c,
      prior,
      priorWeight: master ? T.priorWeightMaster : T.priorWeightHard,
      omniscience: T.omniscience + (master ? 0.1 : 0),
      extraRounds: type === 'pickRole' ? T.extraRoundsPick : 0,
    });
    let idx = res.index;
    // 诈选：次优且胜率很接近时偶尔换
    if (type === 'pickRole' && ctx.rng() < style.bluffProb) {
      const order = res.stats.map((_, i) => i).sort((a, b) => res.stats[b].visits - res.stats[a].visits);
      if (order.length > 1 && res.stats[order[0]].mean - res.stats[order[1]].mean < 0.015) idx = order[1];
    }
    const a = legal[idx];
    const same = a === h.action || JSON.stringify(a) === JSON.stringify(h.action);
    const wr = res.stats[idx].mean;
    const text = same
      ? `${h.text}（推演 ${res.iterations} 局，胜率 ${pct(wr)}）`
      : `推演 ${res.iterations} 局后改主意：${actionLabel(view, a, ctx.names)}胜率 ${pct(wr)}，强过直觉的${actionLabel(view, h.action, ctx.names)}`;
    this.lastThought = makeThought(
      a,
      text,
      legal.map((x, i) => ({ label: actionLabel(view, x, ctx.names), score: Math.round(res.stats[i].mean * 1000) / 1000 })),
      { iterations: res.iterations, ms: Math.round(res.ms), winRate: wr },
    );
    return a;
  }
}

/** 创建 bot。persona 只影响人设相关参数（由调用方放进 ctx.traits），这里保留以便日后扩展。 */
export function createBot(difficulty: Difficulty | 'random', _persona?: Persona): Bot {
  if (difficulty === 'random') return new RandomBot();
  if (difficulty === 'hard' || difficulty === 'master') return new SearchBot(difficulty);
  return new HeuristicBot(difficulty);
}

