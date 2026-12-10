// 根据 getLegalActions 计算人类可用操作与灰显原因。
import type { Action, Card, GameState, PlayerId } from '../engine/types';
import { buildCost as engineBuildCost, getBuildingDef, getPending, incomeAmount, ROLE_BY_ID } from './adapters/engine';
import { roleName } from './events';

export interface Control {
  key: string;
  label: string;
  hotkey?: string;
  enabled: boolean;
  reason?: string;
  action?: Action; // 直接执行
  picker?: 'announce' | 'swap' | 'seize'; // 打开选择弹层
  /** 视觉层级：primary 金色主按钮，secondary 青色次按钮。 */
  tone?: 'primary' | 'secondary';
}

export interface HumanTurnInfo {
  myTurn: boolean;
  waitingFor: string | null;
  controls: Control[];
  buildable: Map<number, Action>;
  buildReason: (card: Card) => string | undefined;
  buildCost: (card: Card) => number | undefined;
}

export function computeControls(s: GameState, me: PlayerId, legal: Action[]): HumanTurnInfo {
  const pend = getPending(s);
  const myTurn = !!pend && pend.player === me && s.phase === 'action';
  const t = myTurn ? s.turn : null;
  const self = s.players[me];
  const waitingFor = pend && pend.player !== me ? s.players[pend.player]?.name ?? null : null;
  const has = (type: Action['type']) => legal.find((a) => a.type === type);
  const notTurn = s.phase === 'gameOver' ? '对局已结束' : s.phase === 'draft' ? '选角阶段' : waitingFor ? `等待 ${waitingFor} 行动` : '不是你的回合';

  const basicReason = (): string => {
    if (!t) return notTurn;
    if (t.step === 'announce') return `须先宣告${t.role === 'mistwalker' ? '雾封' : '点名'}目标`;
    if (t.step === 'drawKeep' || t.step === 'cartographerKeep') return '先挑选保留的牌';
    if (t.basicDone) return '本回合已完成基础行动';
    return '当前不可用';
  };

  const controls: Control[] = [];
  // 宣告
  if (t && (t.role === 'mistwalker' || t.role === 'broker')) {
    const ann = legal.find((a) => a.type === 'announceSilence' || a.type === 'announceBroker');
    controls.push({
      key: 'announce',
      label: t.role === 'mistwalker' ? '宣告雾封' : '宣告点名',
      enabled: !!ann,
      reason: ann ? undefined : t.silenced ? '你的角色被雾封' : '已完成宣告',
      picker: 'announce',
    });
  }
  const tg = has('takeGold');
  controls.push({ key: 'takeGold', label: '拿金', hotkey: 'G', enabled: !!tg, reason: tg ? undefined : basicReason(), action: tg });
  const dc = has('drawCards');
  controls.push({ key: 'drawCards', label: t?.role === 'scholar' && !t.silenced ? '抽牌（抽3留2）' : '抽牌（抽2留1）', hotkey: 'D', enabled: !!dc, reason: dc ? undefined : basicReason(), action: dc });

  const mainReason = (): string => {
    if (!t) return notTurn;
    if (t.step !== 'main') return basicReason() === '本回合已完成基础行动' ? '当前不可用' : `先完成${t.step === 'announce' ? '宣告' : '基础行动'}`;
    return '';
  };

  // 收入
  const ci = has('collectIncome');
  if (!t || ROLE_BY_ID[t.role]?.suit) {
    controls.push({
      key: 'income',
      label: '颜色收入',
      enabled: !!ci,
      action: ci,
      reason: ci ? undefined : !t ? notTurn : t.silenced ? '被雾封：无颜色收入' : t.incomeCollected ? '本回合已收取' : mainReason() || (incomeAmount(s, self, t.role, false) <= 0 ? '城区没有对应颜色的建筑' : '当前不可用'),
    });
  }
  // 角色能力
  if (t) {
    const silencedReason = t.silenced ? '被雾封：不能使用能力' : t.abilityUsed ? '本回合已使用能力' : mainReason() || '当前不可用';
    if (t.role === 'cartographer') {
      const cd = has('cartographerDraw');
      const cs = has('cartographerSwap');
      controls.push({ key: 'cdraw', label: '织图：抽3择留', enabled: !!cd, action: cd, reason: cd ? undefined : silencedReason });
      controls.push({
        key: 'cswap', label: '织图：交换手牌', enabled: !!cs, picker: 'swap',
        reason: cs ? undefined : !t.silenced && !t.abilityUsed && t.step === 'main' && self.hand.length === 0 ? '你没有手牌' : !t.silenced && !t.abilityUsed && t.step === 'main' ? '没有可交换的对象' : silencedReason,
      });
    }
    if (t.role === 'warden') {
      const ws = has('wardenSeize');
      controls.push({
        key: 'seize', label: '征调', enabled: !!ws, picker: 'seize',
        reason: ws ? undefined : !t.silenced && !t.abilityUsed && t.step === 'main' ? '没有可征调的建筑（费用 ≤3、金币足够、目标非风祭司/完成城区）' : silencedReason,
      });
    }
  }
  const wf = has('windForge');
  if (self.city.some((c) => safeDef(c.defId)?.marvel === 'wind_forge')) {
    controls.push({ key: 'forge', label: '风之熔炉：付2抽3', enabled: !!wf, action: wf, reason: wf ? undefined : t?.windForgeUsed ? '本回合已使用' : self.gold < 2 ? '金币不足' : mainReason() || '当前不可用' });
  }
  const et = has('endTurn');
  controls.push({ key: 'endTurn', label: '结束回合', hotkey: 'E', enabled: !!et, action: et, reason: et ? undefined : mainReason() || '当前不可用' });

  // 主次层级：当前步骤推进所需的动作为主按钮，其余为次按钮。
  const step = t?.step;
  for (const c of controls) {
    if (c.key === 'announce') c.tone = step === 'announce' ? 'primary' : 'secondary';
    else if (c.key === 'takeGold' || c.key === 'drawCards') c.tone = step === 'basic' || !t ? 'primary' : 'secondary';
    else if (c.key === 'endTurn') c.tone = step === 'main' ? 'primary' : 'secondary';
    else if (c.key === 'income') c.tone = c.enabled ? 'primary' : 'secondary';
    else c.tone = 'secondary';
  }

  const buildable = new Map<number, Action>();
  for (const a of legal) if (a.type === 'build') buildable.set(a.uid, a);

  const buildCost = (card: Card) => {
    try {
      return engineBuildCost(s, card.defId);
    } catch {
      return safeDef(card.defId)?.cost;
    }
  };

  const buildReason = (card: Card): string | undefined => {
    if (buildable.has(card.uid)) return undefined;
    if (!t) return notTurn;
    if (t.step !== 'main') return mainReason();
    if (t.buildsLeft <= 0) return '本回合建造次数已用完';
    if (self.city.some((c) => c.defId === card.defId)) return '城区已有同名建筑';
    const cost = buildCost(card) ?? 0;
    if (cost > self.gold) return `金币不足（需 ${cost}）`;
    return '当前不可建造';
  };

  return { myTurn, waitingFor, controls, buildable, buildReason, buildCost };
}

function safeDef(defId: string) {
  try { return getBuildingDef(defId); } catch { return null; }
}

export function stepHint(s: GameState, me: PlayerId | null): string {
  const pend = getPending(s);
  if (!pend) return '对局结束';
  const who = pend.player === me ? '你' : s.players[pend.player]?.name;
  if (pend.phase === 'draft') return `${who} 正在选角（第 ${s.draft.pickIndex + 1}/${s.draft.pickOrder.length} 位）`;
  const t = s.turn;
  if (!t) return '';
  const stepText: Record<string, string> = {
    announce: '宣告目标', basic: '基础行动', drawKeep: '挑选保留牌', main: '建造 / 能力', cartographerKeep: '织图择留',
  };
  return `${who}（${roleName(t.role)}）：${stepText[t.step] ?? t.step}${t.silenced ? ' · 被雾封' : ''}`;
}

export interface StepPrompt {
  /** 是否轮到人类做决定。 */
  mine: boolean;
  title: string;
  detail?: string;
}

/** 玩家区提示条：告诉人类现在该做什么、或在等谁。 */
export function stepPrompt(s: GameState, me: PlayerId | null): StepPrompt {
  const pend = getPending(s);
  if (!pend) return { mine: false, title: '对局结束', detail: '查看计分面板' };
  const isMe = me != null && pend.player === me;
  const name = s.players[pend.player]?.name ?? '';
  if (pend.phase === 'draft') {
    if (isMe) return { mine: true, title: '轮到你：选择角色', detail: `你是第 ${s.draft.pickIndex + 1}/${s.draft.pickOrder.length} 位选角` };
    return { mine: false, title: `等待 ${name} 选角`, detail: `第 ${s.draft.pickIndex + 1}/${s.draft.pickOrder.length} 位` };
  }
  const t = s.turn;
  if (!t) return { mine: false, title: '' };
  if (!isMe) return { mine: false, title: `等待 ${name} 行动`, detail: `${roleName(t.role)}${t.silenced ? ' · 被雾封' : ''}` };
  const map: Record<string, [string, string]> = {
    announce: ['轮到你：宣告目标', t.role === 'mistwalker' ? '选一个角色雾封' : '选一个角色点名收钱'],
    basic: ['轮到你：选择基础行动', '拿 2 金，或抽牌择留'],
    drawKeep: ['轮到你：挑选保留的牌', `保留 ${t.keepCount} 张`],
    cartographerKeep: ['轮到你：织图择留', '保留任意张，弃牌换金'],
    main: ['轮到你：建造或使用能力', t.buildsLeft > 0 ? `还可建造 ${t.buildsLeft} 座，完成后结束回合` : '建造次数已用完，可结束回合'],
  };
  const [title, detail] = map[t.step] ?? ['轮到你', ''];
  return { mine: true, title, detail: t.silenced ? `${detail} · 你被雾封` : detail };
}
