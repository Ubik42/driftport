import type { BuildingDef, Card } from '../types.ts';

// 常规建筑 54 张：商埠 14、风祠 13、星学 13、卫所 14。
const REGULAR: BuildingDef[] = [
  // ---- 商埠 trade（14）----
  { id: 'trade_wharf', name: '云帆码头', nameEn: 'Cloudsail Wharf', suit: 'trade', cost: 1, copies: 4 },
  { id: 'trade_buoy_market', name: '浮标集市', nameEn: 'Buoy Market', suit: 'trade', cost: 2, copies: 3 },
  { id: 'trade_exchange', name: '信风交易所', nameEn: 'Tradewind Exchange', suit: 'trade', cost: 3, copies: 3 },
  { id: 'trade_bridge_bank', name: '天桥银庄', nameEn: 'Skybridge Bank', suit: 'trade', cost: 4, copies: 2 },
  { id: 'trade_anchor_guild', name: '金锚商会', nameEn: 'Golden Anchor Guildhall', suit: 'trade', cost: 5, copies: 2 },
  // ---- 风祠 shrine（13）----
  { id: 'shrine_rainbell', name: '雨铃小龛', nameEn: 'Rainbell Niche', suit: 'shrine', cost: 1, copies: 3 },
  { id: 'shrine_whisper_dais', name: '风语石台', nameEn: 'Whisperstone Dais', suit: 'shrine', cost: 2, copies: 3 },
  { id: 'shrine_crane', name: '鹤羽祠', nameEn: 'Craneplume Shrine', suit: 'shrine', cost: 3, copies: 3 },
  { id: 'shrine_cloister', name: '云海修院', nameEn: 'Cloudsea Cloister', suit: 'shrine', cost: 4, copies: 2 },
  { id: 'shrine_zenith_hall', name: '苍穹风殿', nameEn: 'Zenith Wind Hall', suit: 'shrine', cost: 5, copies: 2 },
  // ---- 星学 academy（13）----
  { id: 'academy_star_pavilion', name: '观星亭', nameEn: 'Stargazer Pavilion', suit: 'academy', cost: 1, copies: 3 },
  { id: 'academy_chart_house', name: '风图书坊', nameEn: 'Windchart Scriptorium', suit: 'academy', cost: 2, copies: 3 },
  { id: 'academy_compass_works', name: '罗盘工坊', nameEn: 'Compass Works', suit: 'academy', cost: 3, copies: 3 },
  { id: 'academy_floatstone_lyceum', name: '浮石学宫', nameEn: 'Floatstone Lyceum', suit: 'academy', cost: 4, copies: 2 },
  { id: 'academy_aether_tower', name: '以太实验塔', nameEn: 'Aether Laboratory Tower', suit: 'academy', cost: 5, copies: 2 },
  // ---- 卫所 guard（14）----
  { id: 'guard_lookout_mast', name: '瞭望桅台', nameEn: 'Lookout Mast', suit: 'guard', cost: 1, copies: 4 },
  { id: 'guard_cable_post', name: '缆索哨站', nameEn: 'Cableline Outpost', suit: 'guard', cost: 2, copies: 3 },
  { id: 'guard_gale_battery', name: '风炮台', nameEn: 'Gale Battery', suit: 'guard', cost: 3, copies: 3 },
  { id: 'guard_patrol_dock', name: '巡云舰坞', nameEn: 'Skypatrol Dock', suit: 'guard', cost: 4, copies: 2 },
  { id: 'guard_ironanchor_keep', name: '铁锚要塞', nameEn: 'Ironanchor Keep', suit: 'guard', cost: 5, copies: 2 },
];

// 奇观 12 张（每种 1 张）。
const MARVELS: BuildingDef[] = [
  { id: 'sky_lighthouse', marvel: 'sky_lighthouse', name: '天穹灯塔', nameEn: 'Sky Lighthouse', suit: 'marvel', cost: 5, copies: 1, text: '计分时视为任意一种颜色（用于五色奖励）；颜色收入时也视为任意色。' },
  { id: 'cloud_mint', marvel: 'cloud_mint', name: '云铸币厂', nameEn: 'Cloud Mint', suit: 'marvel', cost: 5, copies: 1, text: '你的基础行动"拿 2 金"改为拿 3 金。' },
  { id: 'star_archive', marvel: 'star_archive', name: '星图档案馆', nameEn: 'Star Chart Archive', suit: 'marvel', cost: 4, copies: 1, text: '你的基础行动"抽牌"时多抽 1 张并多保留 1 张。' },
  { id: 'storm_bastion', marvel: 'storm_bastion', name: '风暴堡垒', nameEn: 'Storm Bastion', suit: 'marvel', cost: 3, copies: 1, text: '不能被征调。计分 +1。' },
  { id: 'drift_dock', marvel: 'drift_dock', name: '漂流船坞', nameEn: 'Drift Dock', suit: 'marvel', cost: 6, copies: 1, text: '计分时，每拥有 1 座费用 ≤2 的建筑 +1 分。' },
  { id: 'echo_bell', marvel: 'echo_bell', name: '回声钟楼', nameEn: 'Echo Belltower', suit: 'marvel', cost: 4, copies: 1, text: '每轮你的回合开始时，若你的角色钟序 ≤3，+1 金。' },
  { id: 'mirror_garden', marvel: 'mirror_garden', name: '镜湖花园', nameEn: 'Mirrorlake Garden', suit: 'marvel', cost: 5, copies: 1, text: '建成时从弃牌堆顶拿回 1 张牌（若有）。计分 +1。' },
  { id: 'wind_forge', marvel: 'wind_forge', name: '风之熔炉', nameEn: 'Wind Forge', suit: 'marvel', cost: 5, copies: 1, text: '每回合一次：支付 1 金，抽 3 张牌。' },
  { id: 'tide_observatory', marvel: 'tide_observatory', name: '潮汐天文台', nameEn: 'Tide Observatory', suit: 'marvel', cost: 3, copies: 1, text: '选角阶段若你持有潮汐钥匙，你可以查看面朝下移除的那张角色。计分 +1。' },
  { id: 'gilded_gate', marvel: 'gilded_gate', name: '镀金之门', nameEn: 'Gilded Gate', suit: 'marvel', cost: 6, copies: 1, text: '计分 +2。' },
  { id: 'wanderer_inn', marvel: 'wanderer_inn', name: '旅人客栈', nameEn: "Wanderer's Inn", suit: 'marvel', cost: 3, copies: 1, text: '每轮结束时若你金币为 0，+1 金。' },
  { id: 'sunken_vault', marvel: 'sunken_vault', name: '沉没金库', nameEn: 'Sunken Vault', suit: 'marvel', cost: 6, copies: 1, text: '游戏结束时每持有 3 金 +1 分（最多 +3）。' },
];

export const BUILDINGS: BuildingDef[] = [...REGULAR, ...MARVELS];

export const BUILDING_BY_ID: Record<string, BuildingDef> = Object.fromEntries(
  BUILDINGS.map((b) => [b.id, b]),
);

export function getBuildingDef(defId: string): BuildingDef {
  const d = BUILDING_BY_ID[defId];
  if (!d) throw new Error(`未知建筑 ${defId}`);
  return d;
}

/** 全部 66 张牌实例，uid = 下标。牌的 uid 与 defId 的对应关系固定，洗牌只改变顺序。 */
export const ALL_CARDS: Card[] = (() => {
  const out: Card[] = [];
  for (const b of BUILDINGS) {
    for (let i = 0; i < b.copies; i++) out.push({ uid: out.length, defId: b.id });
  }
  return out;
})();
