// 实验性"LLM 策士"：把局面摘要与编号后的合法动作交给模型，让它回一个编号。
// 解析失败、越界、超时或网络错误时回退到启发式 bot。规则合法性始终由引擎给出的 legal 列表保证。

import type { Action, PlayerView } from '../../engine/types.ts';
import { getBuildingDef } from '../../engine/index.ts';
import type { Persona } from '../../content/types.ts';
import { HeuristicBot } from '../heuristic.ts';
import { actionLabel, makeThought, playerName, roleLabel } from '../explain.ts';
import { updateMemory } from '../memory.ts';
import type { AsyncBot, Bot, BotContext, Difficulty, Thought } from '../types.ts';
import { callClaude, type LlmConfig } from './client.ts';

const MAX_OPTIONS = 40;

function summarize(view: PlayerView): string {
  const me = view.self;
  const city = (cs: { defId: string }[]) =>
    cs.map((c) => {
      const d = getBuildingDef(c.defId);
      return `${d.name}(${d.cost}${d.suit === 'marvel' ? '奇' : ''})`;
    }).join('、') || '无';
  const lines = [
    `第 ${view.round} 轮，阶段：${view.phase === 'draft' ? '选角' : '行动'}。完成城区需 ${view.targetCity ?? 7} 座。`,
    `我：${me.name}，金币 ${me.gold}，角色 ${me.role ? roleLabel(me.role) : '未选'}。`,
    `我的手牌：${city(me.hand)}`,
    `我的城区（${me.city.length} 座）：${city(me.city)}`,
  ];
  for (const o of view.opponents) {
    lines.push(
      `${playerName(view, o.id)}：金币 ${o.gold}，手牌 ${o.handCount} 张，城区 ${o.city.length} 座[${city(o.city)}]${o.revealedRole ? `，角色 ${roleLabel(o.revealedRole)}` : ''}`,
    );
  }
  if (view.draft.faceUpRemoved.length) lines.push(`面朝上移除：${view.draft.faceUpRemoved.map(roleLabel).join('、')}`);
  if (view.silencedRole) lines.push(`本轮被雾封：${roleLabel(view.silencedRole)}`);
  if (view.brokerTarget) lines.push(`本轮掮客点名：${roleLabel(view.brokerTarget)}`);
  return lines.join('\n');
}

export class LlmStrategistBot implements AsyncBot {
  readonly difficulty: Difficulty = 'normal';
  lastThought: Thought | null = null;
  private readonly cfg: LlmConfig;
  private readonly persona?: Persona;
  private readonly fallback: Bot;

  constructor(cfg: LlmConfig, persona?: Persona, fallback: Bot = new HeuristicBot('normal')) {
    this.cfg = cfg;
    this.persona = persona;
    this.fallback = fallback;
  }

  /** 同步接口：直接用回退 bot。 */
  decide(view: PlayerView, legal: Action[], ctx: BotContext): Action {
    const a = this.fallback.decide(view, legal, ctx);
    this.lastThought = this.fallback.lastThought;
    return a;
  }

  async decideAsync(view: PlayerView, legal: Action[], ctx: BotContext): Promise<Action> {
    if (legal.length <= 1 || legal.length > MAX_OPTIONS || !this.cfg.apiKey) return this.decide(view, legal, ctx);
    updateMemory(view, ctx.memory);
    const options = legal.map((a, i) => `${i + 1}. ${actionLabel(view, a, ctx.names)}`).join('\n');
    const system = [
      '你是原创桌游《浮港议会》（暗选角色 + 城区建造）的策略顾问。',
      '规则要点：每轮暗选 1 个角色，按钟序 1–8 行动；先建满 7 座者触发终局，分数 = 建筑费用和 + 五色 3 分 + 首个完成 4 分（其他完成 2 分）+ 奇观加分。',
      '雾行者宣告一个角色使其失去能力；掮客点名一个角色，持有者揭示时付它最多 3 金；营造师可建 2 座且每座 −1 金；守望官可付 (费用−1) 拆别人费用 ≤3 的建筑。',
      this.persona ? `你的性格：${this.persona.llmStyle}` : '',
      '只回复一个选项编号（阿拉伯数字），不要任何其他文字。',
    ]
      .filter(Boolean)
      .join('\n');
    const user = `${summarize(view)}\n\n合法动作：\n${options}\n\n选择编号：`;
    try {
      const text = await callClaude({ ...this.cfg, effort: this.cfg.effort ?? 'medium' }, system, user, 2048);
      const m = text.match(/\d+/);
      const i = m ? Number(m[0]) - 1 : -1;
      if (i >= 0 && i < legal.length) {
        const a = legal[i];
        this.lastThought = makeThought(a, `策士建议：${actionLabel(view, a, ctx.names)}`);
        return a;
      }
    } catch {
      // 回退
    }
    return this.decide(view, legal, ctx);
  }
}
