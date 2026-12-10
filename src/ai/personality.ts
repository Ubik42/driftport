// 人设 traits -> 决策权重。

import type { PersonaTraits } from '../content/types.ts';
import type { BotContext, Difficulty } from './types.ts';
import type { ValueWeights } from './evaluate.ts';

export interface Style {
  /** 相对得分中对手估值的权重（越高越在意压制他人）。 */
  kappa: number;
  /** 选择针对对象时，领先者的额外权重。 */
  leaderFocus: number;
  /** 估值权重（贪婪影响闲置金币价值）。 */
  value: ValueWeights;
  /** 攻击性角色（雾行者/掮客/守望官）的选角加成。 */
  attackBonus: number;
  /** 选角风险厌恶：被雾封/被收钱的预期损失权重。 */
  riskAversion: number;
  /** 以多大概率做"次优但接近"的选角来隐藏意图。 */
  bluffProb: number;
  /** 记仇：对伤害过我的玩家的额外针对权重。 */
  grudgeMul: number;
  /** 动作选择的 softmax 温度（0 = 总取最优）。 */
  noiseTemp: number;
  /** 是否考虑阻挡后手玩家拿到好角色。 */
  denial: number;
  /** 是否使用偏好模型做角色推断（false = 只用硬约束）。 */
  smartBelief: boolean;
  /** 是否考虑后手玩家与被针对风险。 */
  lookahead: boolean;
}

export function styleFor(traits: PersonaTraits, difficulty: Difficulty): Style {
  const a = clamp01(traits.aggression);
  const g = clamp01(traits.greed);
  const r = clamp01(traits.risk);
  const b = clamp01(traits.bluff);
  const gr = clamp01(traits.grudge);
  const easy = difficulty === 'easy';
  return {
    kappa: 0.3 + 0.4 * a,
    leaderFocus: 0.6 + 0.8 * a,
    value: { goldMul: 0.8 + 0.5 * g, tempo: 0.4 - 0.1 * g },
    attackBonus: 0.5 * a - 0.15,
    riskAversion: easy ? 0.3 : 1.3 - 0.7 * r,
    bluffProb: easy ? 0.1 + 0.2 * b : difficulty === 'master' ? 0.12 * b : 0.25 * b,
    grudgeMul: gr,
    noiseTemp: easy ? 0.9 : difficulty === 'normal' ? 0.05 : 0,
    denial: easy ? 0 : 0.35 + 0.3 * a,
    smartBelief: !easy,
    lookahead: !easy,
  };
}

function clamp01(x: number): number {
  return Number.isFinite(x) ? Math.max(0, Math.min(1, x)) : 0.5;
}

/** 针对对象权重：领先程度 + 记仇。 */
export function targetWeight(style: Style, leadW: number, grudge: number): number {
  return Math.max(0.2, 1 + (leadW - 1) * style.leaderFocus) * (1 + style.grudgeMul * Math.min(2, grudge / 3));
}

/** 从上下文得到风格：人设 traits + 难度，再叠加 styleOverride。 */
export function ctxStyle(ctx: BotContext): Style {
  const st = styleFor(ctx.traits, ctx.difficulty);
  const o = ctx.styleOverride as Partial<Style> | undefined;
  if (!o) return st;
  return { ...st, ...o, value: { ...st.value, ...(o.value ?? {}) } };
}
