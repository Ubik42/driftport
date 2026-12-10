// 在线台词：LLM 只负责"说话"，不参与规则决策。失败或超时时回退到离线台词。

import type { LineTrigger, Persona } from '../../content/types.ts';
import { chooseLine, type LineVars } from '../lines.ts';
import type { Rng } from '../types.ts';
import { callClaude, type LlmConfig } from './client.ts';

export const MAX_LINE_CHARS = 40;

const TRIGGER_DESC: Record<LineTrigger, string> = {
  gameStart: '对局刚开始，向大家打招呼',
  pickRole: '你刚暗选了一个角色（不要透露是哪个）',
  reveal: '你揭示了自己的角色',
  silenced: '你的角色被雾行者雾封了，本轮能力失效',
  silenceOther: '你用雾行者雾封了别人的角色',
  robbed: '掮客点名了你的角色，你被收走了金币',
  robOther: '你作为掮客收到了别人的金币',
  seized: '你的一座建筑被守望官征调拆走了',
  seizeOther: '你用守望官征调了别人的一座建筑',
  buildBig: '你刚建成一座昂贵的建筑或奇观',
  cityComplete: '你的城区建满了',
  opponentLeading: '有对手领先很多',
  win: '你赢得了议会席位（获胜）',
  lose: '对局结束，你输了',
  taunt: '闲聊挑衅一名对手',
  idle: '等待时自言自语',
};

export interface LineRequest {
  persona: Persona;
  trigger: LineTrigger;
  vars: LineVars;
  /** 最近事件的中文摘要（最多几条）。 */
  recentEvents?: string[];
}

function buildPrompt(req: LineRequest): { system: string; user: string } {
  const p = req.persona;
  const system = [
    `你在原创桌游《浮港议会》中扮演 NPC「${p.name}」，称号「${p.title}」。`,
    `人设：${p.bio}`,
    `说话风格：${p.llmStyle}`,
    `只输出这个角色此刻说的一句台词：不超过 ${MAX_LINE_CHARS} 个汉字，不加引号，不写动作或旁白，不解释，不提及 AI 或现实世界。`,
  ].join('\n');
  const lines = [`情境：${TRIGGER_DESC[req.trigger]}。`];
  if (req.vars.target) lines.push(`相关玩家：${req.vars.target}`);
  if (req.vars.role) lines.push(`相关角色：${req.vars.role}`);
  if (req.vars.gold !== undefined) lines.push(`涉及金额：${req.vars.gold} 金`);
  if (req.recentEvents?.length) lines.push(`最近发生：\n- ${req.recentEvents.slice(-5).join('\n- ')}`);
  lines.push('说一句台词。');
  return { system, user: lines.join('\n') };
}

/** 清理模型输出：去引号、取首行、截断到上限。 */
export function sanitizeLine(raw: string, speaker?: string): string {
  let s = raw.split('\n').map((x) => x.trim()).find((x) => x.length > 0) ?? '';
  s = s.replace(/^[「『"“'‘]+|[」』"”'’]+$/g, '').trim();
  if (speaker && (s.startsWith(`${speaker}：`) || s.startsWith(`${speaker}:`))) s = s.slice(speaker.length + 1).trim();
  s = s.replace(/^[「『"“'‘]+|[」』"”'’]+$/g, '').trim();
  const chars = Array.from(s);
  if (chars.length > MAX_LINE_CHARS) s = chars.slice(0, MAX_LINE_CHARS).join('');
  return s;
}

const inflight = new Map<string, Promise<string | null>>();
const lastCall = new Map<string, number>();

/**
 * 生成一句台词。cfg 为空、调用过于频繁或失败时返回离线台词。
 * 同一人设同时只有一个请求；两次请求最少间隔 minIntervalMs。
 */
export async function generateLine(
  req: LineRequest,
  cfg: LlmConfig | null,
  rng: Rng,
  minIntervalMs = 1500,
): Promise<string | null> {
  const offline = () => chooseLine(req.persona, req.trigger, req.vars, rng);
  if (!cfg?.apiKey) return offline();
  const id = req.persona.id;
  const now = Date.now();
  if (inflight.has(id) || now - (lastCall.get(id) ?? 0) < minIntervalMs) return offline();
  lastCall.set(id, now);
  const { system, user } = buildPrompt(req);
  const p = callClaude(cfg, system, user, 1024)
    .then((t) => {
      const s = sanitizeLine(t, req.persona.name);
      return s.length > 0 ? s : offline();
    })
    .catch(() => offline())
    .finally(() => inflight.delete(id));
  inflight.set(id, p);
  return p;
}
