// 风味文本：角色引言、建筑颜色描述、标题与加载提示。

import type { RoleId, Suit } from '../engine/types';

export const GAME_TITLE = '浮港议会';
export const GAME_TITLE_EN = 'Driftport';
export const GAME_SUBTITLE = '云海之上，七座楼换一张议席';

export const ROLE_FLAVOR: Record<RoleId, string> = {
  mistwalker: '"雾不挑人。它只挑我指给它的那一个。"',
  broker: '"每扇门后都有一笔账，我只是先敲门的人。"',
  cartographer: '"地图从不说谎，只是常常换了主人。"',
  harbormaster: '"潮汐钥匙在谁手里，港口就听谁的钟声。"',
  oracle: '"风祠的铃一响，连守望官也要绕道。"',
  scholar: '"星图上每一颗星，都是一张还没翻开的牌。"',
  engineer: '"给我两块云石、一夜风，我还你一条街。"',
  warden: '"超过三层的楼才算城墙，其余的都是违章。"',
};

export interface SuitFlavor {
  name: string;
  color: string;
  text: string;
}

export const SUIT_FLAVOR: Record<Suit, SuitFlavor> = {
  trade: {
    name: '商埠',
    color: '#D4A72C',
    text: '金黄的帆布遮阳下，云丝、星砂与风干鱼一同过秤，飞艇泊位按时辰出租。',
  },
  shrine: {
    name: '风祠',
    color: '#3A9E8C',
    text: '青绿瓦檐下挂满风铃，祭司以铃声读风，水手出航前都来系一条纸符。',
  },
  academy: {
    name: '星学',
    color: '#3B4FA0',
    text: '靛蓝穹顶上开着观星窗，学者在云层最薄的夜里校对星图与航线。',
  },
  guard: {
    name: '卫所',
    color: '#B23A3A',
    text: '赤红的哨塔沿岛缘排开，锁链与铁闩把漂浮的云屿牢牢系在一起。',
  },
  marvel: {
    name: '奇观',
    color: '#7B4FB8',
    text: '紫雾缠绕的传奇建筑，每一座都改写了浮港的一条规矩。',
  },
};

export const LOADING_TIPS: string[] = [
  '正在给云屿系上锚链……',
  '潮汐钥匙在谁手里，谁就先选角色。',
  '后选角色的人，能从剩余牌数推断前面的人拿了什么。',
  '雾行者封的是角色，不是玩家——猜错了就会扑空。',
  '掮客最爱金币多的人。钱包鼓了，记得防一手。',
  '风祭司在场的一轮，守望官拆不动他的楼。',
  '凑齐五种颜色，额外 +3 分。',
  '天穹灯塔计分时能当任意颜色。',
  '营造师一回合能建两座，每座便宜 1 金。',
  '正在校准灯塔的光束角度……',
  '雾市今晚开市，小心钱袋。',
  '首个建满 7 座得 +4 分，但游戏会在本轮结束。',
  '守望官只能拆费用 ≤3 的建筑，建满 7 座的城区不可征调。',
  '正在等待飞艇靠港……',
  '平局时，最后一轮钟序更高的人胜出。',
];
