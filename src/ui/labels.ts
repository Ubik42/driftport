// UI 文案与配色常量。
import type { RoleId, Suit } from '../engine/types';

export const SUIT_LABEL: Record<Suit, string> = {
  trade: '商埠',
  shrine: '风祠',
  academy: '星学',
  guard: '卫所',
  marvel: '奇观',
};

export const SUIT_COLOR: Record<Suit, string> = {
  trade: '#e3b54a',
  shrine: '#3fc1a5',
  academy: '#5c7ee6',
  guard: '#d9534f',
  marvel: '#a46be0',
};

export const ROLE_ORDER: RoleId[] = [
  'mistwalker',
  'broker',
  'cartographer',
  'harbormaster',
  'oracle',
  'scholar',
  'engineer',
  'warden',
];

/** 引擎未就绪时的角色兜底文案（与 SPEC 一致）。 */
export const ROLE_FALLBACK: Record<RoleId, { name: string; order: number; text: string; suit?: Suit }> = {
  mistwalker: { name: '雾行者', order: 1, text: '宣告一个钟序 2–8 的角色，该角色本轮能力被雾封。另抽 1 张牌。' },
  broker: { name: '掮客', order: 2, text: '宣告一个钟序 3–8 的角色。其持有者揭示时付给你 min(3, 其金币) 金。' },
  cartographer: { name: '织图师', order: 3, text: '二选一：抽 3 张保留任意张，弃牌时得 1 金（最多 1）；或与一名玩家交换 1 张随机手牌。' },
  harbormaster: { name: '港督', order: 4, suit: 'trade', text: '立即拿取潮汐钥匙，并获得 1 金。颜色收入：每座商埠 +1 金。' },
  oracle: { name: '风祭司', order: 5, suit: 'shrine', text: '颜色收入：每座风祠 +1 金。本轮城区免疫征调。手牌为 0 时额外抽 1 张。' },
  scholar: { name: '学者', order: 6, suit: 'academy', text: '回合开始时获得 1 金。颜色收入：每座星学抽 1 张牌。基础行动抽牌改为抽 3 留 2。' },
  engineer: { name: '营造师', order: 7, text: '本回合最多建造 2 座，每座费用 −1（最低 1）。另获得 1 金。' },
  warden: { name: '守望官', order: 8, suit: 'guard', text: '颜色收入：每座卫所 +1 金。可支付（费用 − 1）金征调他人费用 ≤ 3 的建筑。' },
};

export type { Difficulty } from '../ai/types';
export const DIFFICULTY_LABEL: Record<import('../ai/types').Difficulty, string> = {
  easy: '新手',
  normal: '标准',
  hard: '老练',
  master: '大师',
};

export const SPEEDS = [0.5, 1, 2, 4] as const;
