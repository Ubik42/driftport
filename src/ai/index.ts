// AI 模块公开入口。

import type { Action, PlayerId, PlayerView } from '../engine/types.ts';
import type { Persona } from '../content/types.ts';
import { createBot } from './bots.ts';
import { makeRng } from './rng.ts';
import { NEUTRAL_TRAITS, createMemory, type Bot, type BotContext, type Difficulty, type Thought } from './types.ts';

export type { AsyncBot, Bot, BotContext, BotMemory, Difficulty, Rng, Thought } from './types.ts';
export { createMemory, NEUTRAL_TRAITS } from './types.ts';
export { createBot, RandomBot, SearchBot, DEFAULT_BUDGET_MS, SEARCH_TUNING, setSearchTuning, type SearchTuning } from './bots.ts';
export { HeuristicBot } from './heuristic.ts';
export { makeRng } from './rng.ts';
export { chooseLine, shouldSpeak, fillVars, type LineVars } from './lines.ts';
export { computeBelief, heldByOpponent, mostLikelyRole, sampleWorld, ROLE_NAMES, NOBODY, type Belief } from './belief.ts';
export { styleFor, type Style } from './personality.ts';
export { stateValues, winVector } from './evaluate.ts';
export { ismcts, type SearchResult } from './ismcts.ts';
export { callClaude, DEFAULT_LLM_MODEL, LlmError, type LlmConfig } from './llm/client.ts';
export { generateLine, sanitizeLine, MAX_LINE_CHARS, type LineRequest } from './llm/lines.ts';
export { LlmStrategistBot } from './llm/strategist.ts';

/**
 * 一个完整的 NPC 代理：bot + 记忆 + 随机数 + 人设。UI 直接用它最省事。
 */
export interface NpcAgent {
  readonly player: PlayerId;
  readonly bot: Bot;
  readonly ctx: BotContext;
  readonly persona?: Persona;
  decide(view: PlayerView, legal: Action[]): Action;
  /** 上一次决策的思考气泡。 */
  readonly thought: Thought | null;
}

export function createNpc(opts: {
  player: PlayerId;
  difficulty: Difficulty | 'random';
  persona?: Persona;
  seed?: number;
  timeBudgetMs?: number;
  names?: Record<PlayerId, string>;
}): NpcAgent {
  const bot = createBot(opts.difficulty, opts.persona);
  const ctx: BotContext = {
    rng: makeRng(opts.seed ?? (Math.random() * 0x7fffffff) | 0),
    traits: opts.persona?.traits ?? NEUTRAL_TRAITS,
    difficulty: opts.difficulty === 'random' ? 'easy' : opts.difficulty,
    memory: createMemory(),
    timeBudgetMs: opts.timeBudgetMs,
    names: opts.names,
  };
  return {
    player: opts.player,
    bot,
    ctx,
    persona: opts.persona,
    decide: (view, legal) => bot.decide(view, legal, ctx),
    get thought() {
      return bot.lastThought;
    },
  };
}
