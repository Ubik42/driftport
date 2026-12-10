// 规则说明页结构化文本。内容以 docs/SPEC.md 为准，修改规则时同步更新本文件。

import type { MarvelId, RoleId, Suit } from '../engine/types';

export interface RuleSection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface RoleQuickRef {
  id: RoleId;
  order: number;
  name: string;
  suit?: Suit;
  ability: string;
  tip: string;
}

export interface MarvelQuickRef {
  id: MarvelId;
  name: string;
  cost: number;
  effect: string;
}

export const RULE_SECTIONS: RuleSection[] = [
  {
    id: 'overview',
    title: '游戏概述',
    paragraphs: [
      '浮港是漂浮在云海上的群岛港城。你是一名行会会长，在云屿上修建建筑，争夺议会席位。',
      '每轮所有人暗选一个角色，再按钟序 1→8 依次行动：拿金、抽牌、建造、发动能力。',
      '有人建满 7 座建筑后，打完当轮即终局，分数最高者获得议会席位。',
    ],
  },
  {
    id: 'components',
    title: '组件',
    paragraphs: ['4–6 名玩家（1 名人类 + 3–5 名 AI NPC）。'],
    bullets: [
      '金币（Gilt）：银行无限。',
      '角色卡 8 张，按钟序 1–8 结算。',
      '建筑牌 66 张：常规建筑 54 张（商埠、风祠、星学、卫所四色）+ 奇观 12 张（紫）。',
      '潮汐钥匙：持有者本轮第一个选角色。',
    ],
  },
  {
    id: 'setup',
    title: '开局',
    paragraphs: ['每人 2 金、4 张手牌。随机一名玩家持潮汐钥匙。'],
  },
  {
    id: 'suits',
    title: '建筑颜色',
    paragraphs: ['常规建筑费用 1–5 金，计分等于费用。奇观费用 3–6，部分有额外计分。'],
    bullets: [
      '商埠（金黄）：港督按商埠数收金。',
      '风祠（青绿）：风祭司按风祠数收金。',
      '星学（靛蓝）：学者按星学数抽牌。',
      '卫所（赤红）：守望官按卫所数收金。',
      '奇观（紫）：各有特殊效果。',
    ],
  },
  {
    id: 'draft',
    title: '选角阶段',
    paragraphs: ['洗混 8 张角色，按人数移除后，从持钥匙者开始顺时针，每人暗选 1 张。'],
    bullets: [
      '面朝下移除 1 张，无人可见。',
      '面朝上移除：4 人 2 张，5 人 1 张，6 人 0 张。港督不会被面朝上移除。',
      '6 人局最后一人从剩下的 2 张中选 1 张，另 1 张面朝下移除。',
      '后选的人能知道前面的人是从几张牌中挑的——这是推理的线索。',
    ],
  },
  {
    id: 'action',
    title: '行动阶段',
    paragraphs: ['按钟序 1→8 呼叫角色。持有者揭示并进行回合；无人持有则跳过。'],
    bullets: [
      '揭示：若被掮客点名，先付钱；若被雾封，本回合无能力、无颜色收入。',
      '基础行动（二选一）：拿 2 金；或抽 2 张保留 1 张（学者为抽 3 留 2）。',
      '建造：从手牌打出 1 座并支付费用（营造师最多 2 座）。不能建与自己城区同名的建筑。',
      '角色能力：回合中任意时刻用一次；雾行者、掮客的宣告必须在基础行动之前完成。',
      '颜色收入：回合中任意时刻结算一次。',
      '结束回合。',
    ],
  },
  {
    id: 'end',
    title: '终局',
    paragraphs: ['任一玩家城区达到 7 座建筑时，本轮剩余角色照常行动，本轮结束后游戏结束。'],
  },
  {
    id: 'scoring',
    title: '计分',
    paragraphs: ['平分时比较最后一轮所持角色的钟序，钟序高者胜。'],
    bullets: [
      '城区每座建筑的费用之和。',
      '拥有全部 5 种颜色：+3。',
      '第一个达到 7 座：+4；本轮其他达到 7 座：+2。',
      '奇观额外分。',
    ],
  },
];

export const ROLE_QUICKREF: RoleQuickRef[] = [
  {
    id: 'mistwalker',
    order: 1,
    name: '雾行者',
    ability: '宣告一个钟序 2–8 的角色，使其本轮"雾封"：照常行动，但无能力、无颜色收入。另抽 1 张牌。',
    tip: '封你猜得最准的强势角色，比如手握大量商埠的人可能拿港督。',
  },
  {
    id: 'broker',
    order: 2,
    name: '掮客',
    ability: '宣告一个钟序 3–8 的角色（不能是被雾封的）。其持有者揭示时付给你 min(4, 其金币) 金。',
    tip: '点名金币多的人最可能拿的角色。',
  },
  {
    id: 'cartographer',
    order: 3,
    name: '织图师',
    ability: '二选一：(a) 抽 3 张，保留任意张，弃牌时得 1 金（最多 1 金）；(b) 与另一名玩家交换 1 张随机手牌。',
    tip: '手牌差时用 (a) 换牌换钱；对手手牌多时用 (b) 碰运气。',
  },
  {
    id: 'harbormaster',
    order: 4,
    name: '港督',
    suit: 'trade',
    ability: '立即拿取潮汐钥匙（被雾封也照拿），并获得 1 金。颜色收入：每座商埠 +1 金。',
    tip: '想下一轮先选角，就拿港督。',
  },
  {
    id: 'oracle',
    order: 5,
    name: '风祭司',
    suit: 'shrine',
    ability: '颜色收入：每座风祠 +1 金。本轮城区免疫征调。手牌为 0 时额外抽 1 张。',
    tip: '城区里有怕被拆的便宜建筑时，用它防守。',
  },
  {
    id: 'scholar',
    order: 6,
    name: '学者',
    suit: 'academy',
    ability: '回合开始时获得 1 金。颜色收入：每座星学抽 1 张牌。基础行动"抽牌"改为抽 3 留 2。',
    tip: '缺牌时的最佳选择。',
  },
  {
    id: 'engineer',
    order: 7,
    name: '营造师',
    ability: '本回合最多建造 2 座，每座费用 −1（最低 1）。另获得 1 金。',
    tip: '手里有两张想建的牌、冲刺 7 座时首选。',
  },
  {
    id: 'warden',
    order: 8,
    name: '守望官',
    suit: 'guard',
    ability: '颜色收入：每座卫所 +1 金。可征调一次：付 (费用 − 1) 金，拆掉他人一座费用 ≤3 的建筑。不能征调已建满 7 座者和风祭司持有者。',
    tip: '拆掉领先者的 1 费建筑几乎免费，也能破坏对方的五色奖励。',
  },
];

export const MARVEL_QUICKREF: MarvelQuickRef[] = [
  { id: 'sky_lighthouse', name: '天穹灯塔', cost: 5, effect: '计分时视为任意一种颜色（用于五色奖励）。' },
  { id: 'cloud_mint', name: '云铸币厂', cost: 5, effect: '基础行动"拿 2 金"改为拿 3 金。' },
  { id: 'star_archive', name: '星图档案馆', cost: 4, effect: '基础行动"抽牌"时多抽 1 张并多保留 1 张。' },
  { id: 'storm_bastion', name: '风暴堡垒', cost: 3, effect: '不能被征调。计分 +1。' },
  { id: 'drift_dock', name: '漂流船坞', cost: 6, effect: '计分时每拥有 1 座费用 ≤2 的建筑 +1 分。' },
  { id: 'echo_bell', name: '回声钟楼', cost: 4, effect: '每轮你的回合开始时，若所持角色钟序 ≤3，+1 金。' },
  { id: 'mirror_garden', name: '镜湖花园', cost: 5, effect: '建成时从弃牌堆顶拿回 1 张牌（若有）。计分 +1。' },
  { id: 'wind_forge', name: '风之熔炉', cost: 5, effect: '回合中一次：支付 1 金，抽 3 张牌。' },
  { id: 'tide_observatory', name: '潮汐天文台', cost: 3, effect: '持有钥匙时，选角阶段可先查看面朝下移除的角色。计分 +1。' },
  { id: 'gilded_gate', name: '镀金之门', cost: 6, effect: '计分 +2。' },
  { id: 'wanderer_inn', name: '旅人客栈', cost: 3, effect: '每轮结束时若你金币为 0，+1 金。' },
  { id: 'sunken_vault', name: '沉没金库', cost: 6, effect: '游戏结束时每持有 3 金 +1 分（最多 +3）。' },
];

export const NEWBIE_TIPS: string[] = [
  '开局手牌少就先抽牌，金币少就先拿金；建筑是唯一的主要得分来源，别一直囤着。',
  '前两轮优先建 1–3 费的便宜建筑，尽早铺开城区。',
  '留意五种颜色：凑齐商埠、风祠、星学、卫所、奇观各一座就有 +3 分。',
  '你建了很多某色建筑后，对应的收入角色（港督、风祭司、学者、守望官）收益会很高——别人也看得到。',
  '选角时数一数还剩几张牌：前面的人从多少张里挑，暗示了他可能拿走什么。',
  '金币多的时候要防掮客，城区有廉价建筑时要防守望官；风祭司能让你一轮免疫征调。',
  '想冲刺 7 座时选营造师，一回合两座、每座便宜 1 金。',
  '首个建满 7 座得 +4，但会让游戏在本轮结束——先算一下自己是否领先。',
];
