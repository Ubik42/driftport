// 离线台词挑选。台词数据来自 src/content 的 Persona.lines；这里负责触发频率、避免重复、填充占位符。

import type { LineTrigger, Persona } from '../content/types.ts';
import type { Rng } from './types.ts';

export interface LineVars {
  target?: string;
  role?: string;
  gold?: number | string;
}

/** 人设缺台词时的通用兜底。 */
const FALLBACK: Partial<Record<LineTrigger, string[]>> = {
  gameStart: ['开局了，诸位请。'],
  pickRole: ['定了。'],
  reveal: ['{role}，登场。'],
  silenced: ['被雾封了……'],
  silenceOther: ['{role}，这轮歇着吧。'],
  robbed: ['{gold} 金就这么没了。'],
  robOther: ['多谢 {target} 的 {gold} 金。'],
  seized: ['我的楼！'],
  seizeOther: ['{target}，得罪了。'],
  buildBig: ['好大的工程。'],
  cityComplete: ['城区落成！'],
  opponentLeading: ['{target} 跑得太快了。'],
  win: ['议会席位是我的了。'],
  lose: ['下一局再来。'],
  taunt: ['{target}，就这？'],
  idle: ['……'],
};

/** 必然发言的触发（不受健谈度过滤）。 */
const ALWAYS: LineTrigger[] = ['win', 'lose', 'cityComplete', 'gameStart'];

/** 各触发的基础发言概率（再乘以健谈度）。 */
const BASE_RATE: Partial<Record<LineTrigger, number>> = {
  pickRole: 0.25,
  reveal: 0.5,
  silenced: 0.9,
  silenceOther: 0.7,
  robbed: 0.9,
  robOther: 0.7,
  seized: 1,
  seizeOther: 0.8,
  buildBig: 0.6,
  opponentLeading: 0.4,
  taunt: 0.2,
  idle: 0.1,
};

export function fillVars(template: string, vars: LineVars): string {
  return template.replace(/\{(target|role|gold)\}/g, (m, k: keyof LineVars) => {
    const v = vars[k];
    return v === undefined ? m : String(v);
  });
}

/** 是否应该说话（按健谈度与触发类型）。 */
export function shouldSpeak(persona: Persona, trigger: LineTrigger, rng: Rng): boolean {
  if (ALWAYS.includes(trigger)) return true;
  const base = BASE_RATE[trigger] ?? 0.5;
  const chat = persona.traits.chattiness;
  return rng() < Math.min(1, base * (0.4 + 1.2 * chat));
}

const recent = new Map<string, string[]>();

/**
 * 挑一句离线台词并填充占位符。没有可用台词或缺少必要变量时返回 null。
 * 同一人设同一触发会避开最近用过的两句。
 */
export function chooseLine(persona: Persona, trigger: LineTrigger, vars: LineVars, rng: Rng): string | null {
  const pool = (persona.lines[trigger]?.length ? persona.lines[trigger] : FALLBACK[trigger]) ?? [];
  // 过滤掉缺少变量的模板
  const ok = pool.filter((t) => {
    for (const m of t.matchAll(/\{(target|role|gold)\}/g)) if (vars[m[1] as keyof LineVars] === undefined) return false;
    return true;
  });
  if (!ok.length) return null;
  const key = `${persona.id}:${trigger}`;
  const used = recent.get(key) ?? [];
  const fresh = ok.filter((t) => !used.includes(t));
  const cands = fresh.length ? fresh : ok;
  const t = cands[Math.floor(rng() * cands.length)];
  recent.set(key, [t, ...used].slice(0, 2));
  return fillVars(t, vars);
}
