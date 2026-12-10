// 决策理由：把决策依据转成一句中文，供 UI 的"NPC 思考气泡"与复盘使用。

import type { Action, PlayerId, PlayerView, RoleId } from '../engine/types.ts';
import { getBuildingDef } from '../engine/index.ts';
import { ROLE_NAMES } from './belief.ts';
import type { Thought } from './types.ts';

export function playerName(view: PlayerView, p: PlayerId, names?: Record<PlayerId, string>): string {
  if (names?.[p]) return names[p];
  if (p === view.me) return view.self.name;
  return view.opponents.find((o) => o.id === p)?.name ?? `玩家${p + 1}`;
}

export function roleLabel(r: RoleId): string {
  return ROLE_NAMES[r];
}

export function cardName(defId: string): string {
  return getBuildingDef(defId).name;
}

export function pct(x: number): string {
  return `${Math.round(x * 100)}%`;
}

export function kindOf(a: Action): Thought['kind'] {
  switch (a.type) {
    case 'pickRole':
      return 'pick';
    case 'announceSilence':
    case 'announceBroker':
      return 'announce';
    case 'takeGold':
    case 'drawCards':
      return 'basic';
    case 'keepCards':
      return 'keep';
    case 'build':
      return 'build';
    case 'collectIncome':
      return 'income';
    case 'endTurn':
      return 'end';
    case 'cartographerDraw':
    case 'cartographerSwap':
    case 'wardenSeize':
    case 'windForge':
      return 'ability';
  }
}

/** 动作的简短中文标签（用于分数表）。 */
export function actionLabel(view: PlayerView, a: Action, names?: Record<PlayerId, string>): string {
  switch (a.type) {
    case 'pickRole':
      return roleLabel(a.role);
    case 'announceSilence':
      return `雾封${roleLabel(a.target)}`;
    case 'announceBroker':
      return `点名${roleLabel(a.target)}`;
    case 'takeGold':
      return '拿金币';
    case 'drawCards':
      return '抽牌';
    case 'keepCards': {
      const pool = view.turn?.drawn ?? [];
      const ns = a.uids.map((u) => pool.find((c) => c.uid === u)).filter(Boolean).map((c) => cardName(c!.defId));
      return ns.length ? `留下${ns.join('、')}` : '全部弃掉';
    }
    case 'build': {
      const c = view.self.hand.find((x) => x.uid === a.uid);
      return c ? `建${cardName(c.defId)}` : '建造';
    }
    case 'collectIncome':
      return '收颜色收入';
    case 'cartographerDraw':
      return '织图抽牌';
    case 'cartographerSwap':
      return `与${playerName(view, a.target, names)}换牌`;
    case 'wardenSeize': {
      const o = view.opponents.find((x) => x.id === a.target);
      const c = o?.city.find((x) => x.uid === a.uid);
      return `征调${playerName(view, a.target, names)}的${c ? cardName(c.defId) : '建筑'}`;
    }
    case 'windForge':
      return '风之熔炉';
    case 'endTurn':
      return '结束回合';
  }
}

export function makeThought(
  action: Action,
  text: string,
  scores?: { label: string; score: number }[],
  search?: Thought['search'],
): Thought {
  return { action, text, kind: kindOf(action), scores, search };
}
