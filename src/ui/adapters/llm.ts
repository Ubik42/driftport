// 可选在线台词：用户在设置页填入 Anthropic API key 后启用。key 只存本机 localStorage。
// 请求由 src/ai/llm 的 generateLine 发出（浏览器直连 Messages API，失败时回退离线台词）。
import type { LineTrigger, Persona } from '../../content/types';
import { generateLine } from '../../ai';
import type { LineVars } from './ai';

const KEY = 'driftport.anthropicKey';
const ENABLED = 'driftport.llmEnabled';

export function loadApiKey(): string {
  try { return localStorage.getItem(KEY) ?? ''; } catch { return ''; }
}
export function saveApiKey(k: string) {
  try { if (k) localStorage.setItem(KEY, k); else localStorage.removeItem(KEY); } catch { /* 存储不可用 */ }
}
export function loadLlmEnabled(): boolean {
  try { return localStorage.getItem(ENABLED) === '1'; } catch { return false; }
}
export function saveLlmEnabled(v: boolean) {
  try { localStorage.setItem(ENABLED, v ? '1' : '0'); } catch { /* 存储不可用 */ }
}

/** 返回在线台词；未启用、失败或与离线台词相同时返回 null，调用方保留离线台词。 */
export async function llmLine(
  persona: Persona,
  trigger: LineTrigger,
  vars: LineVars,
  offline: string | null,
  recentEvents: string[],
): Promise<string | null> {
  const apiKey = loadApiKey();
  if (!apiKey || !loadLlmEnabled()) return null;
  try {
    const line = await generateLine({ persona, trigger, vars, recentEvents }, { apiKey, effort: 'low', timeoutMs: 12000 }, Math.random);
    return line && line !== offline ? line : null;
  } catch {
    return null;
  }
}
