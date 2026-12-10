// AI 适配层：包装 src/ai。UI 侧 bot 句柄持有 BotContext（记忆、人设特质、难度、随机数）。
import type { Action, PlayerId, PlayerView } from '../../engine/types';
import type { LineTrigger, Persona } from '../../content/types';
import { chooseLine as aiChooseLine, createBot as aiCreateBot, createMemory, makeRng, type BotContext, type Difficulty } from '../../ai';

export interface BotLike {
  decide(view: PlayerView, legal: Action[], opts: { timeBudgetMs?: number; names: Record<PlayerId, string> }): Action;
  /** 上一次决策的理由（思考气泡）。 */
  thought(): string | null;
}

export function createBot(difficulty: Difficulty, persona: Persona, seed: number): BotLike {
  const bot = aiCreateBot(difficulty, persona);
  const ctx: BotContext = {
    rng: makeRng(seed),
    traits: persona.traits,
    difficulty,
    memory: createMemory(),
  };
  return {
    decide(view, legal, opts) {
      ctx.timeBudgetMs = opts.timeBudgetMs;
      ctx.names = opts.names;
      return bot.decide(view, legal, ctx);
    },
    thought() {
      return bot.lastThought?.text ?? null;
    },
  };
}

export type LineVars = { target?: string; role?: string; gold?: number };

export function chooseLine(persona: Persona, trigger: LineTrigger, vars: LineVars, rng: () => number = Math.random): string | null {
  try {
    return aiChooseLine(persona, trigger, vars, rng);
  } catch {
    return null;
  }
}
