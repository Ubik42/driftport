import type { RoleDef, RoleId } from '../types.ts';

/** 8 个角色，按钟序排列。 */
export const ROLES: RoleDef[] = [
  {
    id: 'mistwalker',
    order: 1,
    name: '雾行者',
    nameEn: 'Mistwalker',
    text: '回合开始时宣告一个钟序 2–8 的角色，使其本轮被"雾封"：持有者照常行动，但不能用角色能力，也不获得颜色收入。宣告后另抽 1 张牌。',
  },
  {
    id: 'broker',
    order: 2,
    name: '掮客',
    nameEn: 'Broker',
    text: '回合开始时宣告一个钟序 3–8 的角色（不能是被雾封的角色）。该角色持有者揭示时，立刻付给你 min(3, 其当前金币) 金。',
  },
  {
    id: 'cartographer',
    order: 3,
    name: '织图师',
    nameEn: 'Cartographer',
    text: '二选一：(a) 抽 3 张牌，保留任意张，其余弃掉，弃牌时得 1 金（最多 1 金）；(b) 与另一名有手牌的玩家各交出 1 张随机手牌互换。',
  },
  {
    id: 'harbormaster',
    order: 4,
    name: '港督',
    nameEn: 'Harbormaster',
    suit: 'trade',
    text: '揭示时立即拿取潮汐钥匙（被雾封也拿），并获得 1 金。颜色收入：每座商埠 +1 金。',
  },
  {
    id: 'oracle',
    order: 5,
    name: '风祭司',
    nameEn: 'Wind Oracle',
    suit: 'shrine',
    text: '颜色收入：每座风祠 +1 金。本轮你的城区免疫守望官的征调。回合开始时若手牌为 0，额外抽 1 张。',
  },
  {
    id: 'scholar',
    order: 6,
    name: '学者',
    nameEn: 'Scholar',
    suit: 'academy',
    text: '回合开始时获得 1 金。颜色收入：每座星学抽 1 张牌。基础行动选"抽牌"时改为抽 3 留 2。',
  },
  {
    id: 'engineer',
    order: 7,
    name: '营造师',
    nameEn: 'Engineer',
    text: '回合开始时获得 1 金。本回合最多建造 2 座建筑，每座费用 −1（最低 1）。',
  },
  {
    id: 'warden',
    order: 8,
    name: '守望官',
    nameEn: 'Warden',
    suit: 'guard',
    text: '颜色收入：每座卫所 +1 金。可征调一次：支付（目标费用 − 1）金，把另一名玩家城区中费用 ≤3 的一座建筑移入弃牌堆。不能征调已完成城区（≥7 座）的玩家与风祭司持有者。',
  },
];

export const ROLE_IDS: RoleId[] = ROLES.map((r) => r.id);

export const ROLE_BY_ID: Record<RoleId, RoleDef> = Object.fromEntries(
  ROLES.map((r) => [r.id, r]),
) as Record<RoleId, RoleDef>;

/** 钟序 1..8 -> RoleId（下标 0 空置）。 */
export const ROLE_BY_ORDER: RoleId[] = ['mistwalker', ...ROLE_IDS];
