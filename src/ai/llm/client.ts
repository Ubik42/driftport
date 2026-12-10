// 浏览器直连 Anthropic Messages API 的最小客户端。
// 工程不引入 @anthropic-ai/sdk（纯前端、无后端、不新增依赖），因此直接用 fetch 调用 POST /v1/messages。
// 浏览器直连必须带请求头 anthropic-dangerous-direct-browser-access: true。
// API key 由用户在设置界面填写，只保存在本机浏览器；请勿把 key 写进代码或仓库。

export const DEFAULT_LLM_MODEL = 'claude-haiku-5-5';
export const ANTHROPIC_VERSION = '2023-06-01';

export interface LlmConfig {
  apiKey: string;
  model?: string;
  /** 默认 https://api.anthropic.com */
  baseUrl?: string;
  timeoutMs?: number;
  /** 思考深度：台词用 low 即可。 */
  effort?: 'low' | 'medium' | 'high';
}

export class LlmError extends Error {
  readonly status: number | null;
  readonly kind: 'auth' | 'rate_limit' | 'bad_request' | 'server' | 'network' | 'refusal' | 'empty';
  constructor(kind: LlmError['kind'], message: string, status: number | null = null) {
    super(message);
    this.kind = kind;
    this.status = status;
  }
}

interface MessagesResponse {
  content?: { type: string; text?: string }[];
  stop_reason?: string;
}

/** 发送单轮请求，返回拼接后的文本。失败抛出 LlmError。 */
export async function callClaude(cfg: LlmConfig, system: string, user: string, maxTokens = 1024): Promise<string> {
  if (!cfg.apiKey) throw new LlmError('auth', '未设置 API key');
  const url = `${(cfg.baseUrl ?? 'https://api.anthropic.com').replace(/\/$/, '')}/v1/messages`;
  const body = {
    model: cfg.model ?? DEFAULT_LLM_MODEL,
    max_tokens: maxTokens,
    system,
    messages: [{ role: 'user', content: user }],
    output_config: { effort: cfg.effort ?? 'low' },
  };
  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': cfg.apiKey,
        'anthropic-version': ANTHROPIC_VERSION,
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(cfg.timeoutMs ?? 8000),
    });
  } catch (e) {
    throw new LlmError('network', `网络错误：${(e as Error).message}`);
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    const kind: LlmError['kind'] =
      res.status === 401 || res.status === 403
        ? 'auth'
        : res.status === 429
          ? 'rate_limit'
          : res.status >= 500
            ? 'server'
            : 'bad_request';
    throw new LlmError(kind, `HTTP ${res.status}：${text.slice(0, 200)}`, res.status);
  }
  const data = (await res.json()) as MessagesResponse;
  if (data.stop_reason === 'refusal') throw new LlmError('refusal', '模型拒绝回答');
  const out = (data.content ?? [])
    .filter((b) => b.type === 'text' && b.text)
    .map((b) => b.text!)
    .join('')
    .trim();
  if (!out) throw new LlmError('empty', '模型未返回文本');
  return out;
}
