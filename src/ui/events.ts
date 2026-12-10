// 事件 → 日志文本 / 动画 / NPC 台词触发。
import type { GameEvent, GameState, PlayerId, RoleId } from '../engine/types';
import type { LineTrigger } from '../content/types';
import { getBuildingDef, ROLE_BY_ID } from './adapters/engine';
import { SUIT_LABEL } from './labels';
import type { LineVars } from './adapters/ai';

export function roleName(r: RoleId | null | undefined): string {
  if (!r) return '—';
  return ROLE_BY_ID[r]?.name ?? r;
}

export function buildingName(defId: string): string {
  try { return getBuildingDef(defId).name; } catch { return defId; }
}

const REASON: Record<string, string> = {
  basic: '基础行动', income: '颜色收入', cartographer: '织图师', mistwalker: '雾行者', oracle: '风祭司',
  engineer: '营造师', harbormaster: '港督', scholar: '学者', echo_bell: '回声钟楼', wanderer_inn: '旅人客栈', wind_forge: '风之熔炉', mirror_garden: '镜湖花园',
};
const reasonText = (r: string) => REASON[r] ?? r;

function pname(s: GameState, p: PlayerId, me: PlayerId | null) {
  return p === me ? '你' : (s.players[p]?.name ?? `玩家${p + 1}`);
}

/** 返回日志文本；对当前视角不可见的事件返回 null。 */
export function formatEvent(e: GameEvent, s: GameState, me: PlayerId | null): { text: string; private?: boolean; tone?: string } | null {
  const N = (p: PlayerId) => pname(s, p, me);
  switch (e.type) {
    case 'roundStart':
      return {
        text: `—— 第 ${e.round} 轮 —— 潮汐钥匙在 ${N(e.keyHolder)} 手中${e.faceUpRemoved.length ? `；明面移除：${e.faceUpRemoved.map(roleName).join('、')}` : ''}`,
        tone: 'round',
      };
    case 'rolePicked':
      if (e.player !== me) return null;
      return { text: `（私密）你选择了 ${roleName(e.role)}`, private: true };
    case 'rolePickedPublic':
      return { text: `${N(e.player)} 从 ${e.availableCount} 张中暗选了角色` };
    case 'roleCalled':
      return { text: e.player == null ? `呼叫 ${ROLE_BY_ID[e.role]?.order ?? ''}·${roleName(e.role)}：无人应答` : `呼叫 ${ROLE_BY_ID[e.role]?.order ?? ''}·${roleName(e.role)}：${N(e.player)} 揭示`, tone: 'call' };
    case 'silenced':
      return { text: `${N(e.by)} 以雾封住了 ${roleName(e.target)}`, tone: 'fog' };
    case 'brokerMarked':
      return { text: `${N(e.by)} 点名 ${roleName(e.target)} 付账` };
    case 'brokerPaid':
      return { text: `${N(e.from)} 付给掮客 ${N(e.to)} ${e.amount} 金` };
    case 'gold':
      return { text: `${N(e.player)} ${e.amount >= 0 ? '+' : ''}${e.amount} 金（${reasonText(e.reason)}）` };
    case 'drew':
      return { text: `${N(e.player)} 抽 ${e.count} 张（${reasonText(e.reason)}）` };
    case 'kept':
      return { text: `${N(e.player)} 保留 ${e.count} 张` };
    case 'built': {
      let suit = '';
      try { suit = SUIT_LABEL[getBuildingDef(e.card.defId).suit]; } catch { /* */ }
      return { text: `${N(e.player)} 建造 ${buildingName(e.card.defId)}（${suit}，${e.cost} 金）`, tone: 'build' };
    }
    case 'seized':
      return { text: `${N(e.by)} 支付 ${e.paid} 金，征调了 ${N(e.target)} 的 ${buildingName(e.card.defId)}`, tone: 'warn' };
    case 'swapped':
      return { text: `${N(e.a)} 与 ${N(e.b)} 交换了 1 张随机手牌` };
    case 'keyTaken':
      return { text: `${N(e.player)} 拿到潮汐钥匙` };
    case 'cityComplete':
      return { text: `${N(e.player)} 的城区建满！（第 ${e.order} 个）`, tone: 'warn' };
    case 'turnEnd':
      return null;
    case 'gameOver':
      return { text: '—— 对局结束 ——', tone: 'round' };
  }
  return null;
}

export interface LineCue {
  player: PlayerId;
  trigger: LineTrigger;
  vars: LineVars;
  weight: number; // 相对优先级（同一玩家一批事件只说一句，取最高者）
}

/** 从一批事件推导 NPC 台词触发。prev 为动作前状态，next 为动作后状态。 */
export function lineCues(events: GameEvent[], prev: GameState, next: GameState): LineCue[] {
  const cues: LineCue[] = [];
  const name = (p: PlayerId) => next.players[p]?.name ?? '';
  for (const e of events) {
    switch (e.type) {
      case 'rolePickedPublic':
        cues.push({ player: e.player, trigger: 'pickRole', vars: {}, weight: 0.25 });
        break;
      case 'roleCalled':
        if (e.player != null) {
          if (next.silencedRole === e.role) cues.push({ player: e.player, trigger: 'silenced', vars: { role: roleName(e.role) }, weight: 1 });
          else cues.push({ player: e.player, trigger: 'reveal', vars: { role: roleName(e.role) }, weight: 0.35 });
        }
        break;
      case 'silenced':
        cues.push({ player: e.by, trigger: 'silenceOther', vars: { role: roleName(e.target) }, weight: 0.8 });
        break;
      case 'brokerPaid':
        cues.push({ player: e.from, trigger: 'robbed', vars: { target: name(e.to), gold: e.amount }, weight: 1 });
        cues.push({ player: e.to, trigger: 'robOther', vars: { target: name(e.from), gold: e.amount }, weight: 0.6 });
        break;
      case 'seized':
        cues.push({ player: e.target, trigger: 'seized', vars: { target: name(e.by) }, weight: 1 });
        cues.push({ player: e.by, trigger: 'seizeOther', vars: { target: name(e.target) }, weight: 0.7 });
        break;
      case 'built': {
        let big = e.cost >= 5;
        try { big = big || getBuildingDef(e.card.defId).suit === 'marvel'; } catch { /* */ }
        if (big) cues.push({ player: e.player, trigger: 'buildBig', vars: {}, weight: 0.8 });
        break;
      }
      case 'cityComplete':
        cues.push({ player: e.player, trigger: 'cityComplete', vars: {}, weight: 1.2 });
        break;
      case 'turnEnd': {
        const lead = leader(next);
        if (lead && lead.margin >= 8 && lead.player !== e.player) {
          cues.push({ player: e.player, trigger: 'opponentLeading', vars: { target: name(lead.player) }, weight: 0.3 });
        } else {
          cues.push({ player: e.player, trigger: Math.random() < 0.5 ? 'taunt' : 'idle', vars: {}, weight: 0.12 });
        }
        break;
      }
      case 'gameOver':
        for (const sl of e.scores) cues.push({ player: sl.player, trigger: sl.rank === 1 ? 'win' : 'lose', vars: {}, weight: 1.5 });
        break;
      default:
        break;
    }
  }
  void prev;
  return cues;
}

function cityValue(s: GameState, p: PlayerId) {
  return s.players[p].city.reduce((a, c) => {
    try { return a + getBuildingDef(c.defId).cost; } catch { return a; }
  }, 0);
}

function leader(s: GameState): { player: PlayerId; margin: number } | null {
  const vals = s.players.map((p) => ({ p: p.id, v: cityValue(s, p.id) })).sort((a, b) => b.v - a.v);
  if (vals.length < 2) return null;
  return { player: vals[0].p, margin: vals[0].v - vals[1].v };
}
