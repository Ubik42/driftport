// AI 模块契约。UI 与无头模拟只依赖本文件与 src/ai/index.ts。

import type { Action, PlayerId, PlayerView, RoleId } from '../engine/types.ts';
import type { PersonaTraits } from '../content/types.ts';

export type Difficulty = 'easy' | 'normal' | 'hard' | 'master';

/** 0..1 均匀随机数生成器。 */
export type Rng = () => number;

/** 跨回合持久的记忆。由调用方保存并在每次 decide 时传回（也可交给 createBot 内部保存）。 */
export interface BotMemory {
  /** 每名玩家对我造成的伤害累计（雾封、掮客收钱、征调），用于记仇。 */
  grudges: Record<PlayerId, number>;
  /** 我在每轮选角时看到的可选角色（轮次 -> 可选列表），用于角色推断。 */
  draftSeen: Record<number, { available: RoleId[]; pickIndex: number }>;
  /** 每轮各玩家最终揭示的角色（轮次 -> 玩家 -> 角色），用于学习对手偏好。 */
  revealedHistory: Record<number, Record<PlayerId, RoleId>>;
  /** 每轮选角阶段的公开局面快照（轮次 -> 按玩家 id），用于推断对手选角偏好。 */
  snapshots: Record<number, SnapPlayer[]>;
  /** 已处理到的事件数量。 */
  eventCursor: number;
  /** 上一次处理事件的轮次（用于检测新对局）。 */
  lastRound: number;
}

export interface SnapPlayer {
  gold: number;
  handCount: number;
  city: string[]; // defId
}

export interface BotContext {
  rng: Rng;
  traits: PersonaTraits;
  difficulty: Difficulty;
  memory: BotMemory;
  /** 搜索时间预算（毫秒），覆盖难度默认值。 */
  timeBudgetMs?: number;
  /** 搜索迭代上限，便于无头模拟时使用确定性预算。 */
  iterationBudget?: number;
  /** 覆盖人设推导出的风格参数（实验或 UI 微调用），类型见 personality.ts 的 Style。 */
  styleOverride?: Record<string, unknown>;
  /** 各玩家显示名（用于理由文本）。缺省用视图中的名字。 */
  names?: Record<PlayerId, string>;
}

/** 一次决策的解释，供 UI 显示 NPC 思考气泡。 */
export interface Thought {
  action: Action;
  /** 一句中文理由。 */
  text: string;
  /** 决策类别，便于 UI 选择图标。 */
  kind: 'pick' | 'announce' | 'basic' | 'keep' | 'build' | 'ability' | 'income' | 'end' | 'other';
  /** 候选动作得分（可选，复盘用）。 */
  scores?: { label: string; score: number }[];
  /** 搜索统计（ISMCTS）。 */
  search?: { iterations: number; ms: number; winRate: number };
}

export interface Bot {
  readonly difficulty: Difficulty;
  decide(view: PlayerView, legal: Action[], ctx: BotContext): Action;
  /** 上一次 decide 的理由。 */
  lastThought: Thought | null;
}

/** 异步 bot（LLM 策士）。 */
export interface AsyncBot extends Bot {
  decideAsync(view: PlayerView, legal: Action[], ctx: BotContext): Promise<Action>;
}

export function createMemory(): BotMemory {
  return { grudges: {}, draftSeen: {}, revealedHistory: {}, snapshots: {}, eventCursor: 0, lastRound: 0 };
}

export const NEUTRAL_TRAITS: PersonaTraits = {
  aggression: 0.5,
  greed: 0.5,
  risk: 0.5,
  bluff: 0.1,
  grudge: 0.3,
  chattiness: 0.5,
};
