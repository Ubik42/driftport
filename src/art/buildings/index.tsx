// 常规建筑专属插画登记表：defId → 绘制函数。
import type { ReactNode } from 'react';
import type { Suit } from '../../engine/types';
import { AnchorGuild, BridgeBank, BuoyMarket, Exchange, Wharf } from './trade';
import { Cloister, CraneShrine, Rainbell, WhisperDais, ZenithHall } from './shrine';
import { AetherTower, ChartHouse, CompassWorks, FloatstoneLyceum, StarPavilion } from './academy';
import { CablePost, GaleBattery, IronanchorKeep, LookoutMast, PatrolDock } from './guard';

export interface BuildingDraw {
  suit: Suit;
  render: (seed: number) => ReactNode;
}

export const BUILDING_DRAW: Record<string, BuildingDraw> = {
  trade_wharf: { suit: 'trade', render: (s) => <Wharf seed={s} /> },
  trade_buoy_market: { suit: 'trade', render: (s) => <BuoyMarket seed={s} /> },
  trade_exchange: { suit: 'trade', render: (s) => <Exchange seed={s} /> },
  trade_bridge_bank: { suit: 'trade', render: (s) => <BridgeBank seed={s} /> },
  trade_anchor_guild: { suit: 'trade', render: (s) => <AnchorGuild seed={s} /> },
  shrine_rainbell: { suit: 'shrine', render: (s) => <Rainbell seed={s} /> },
  shrine_whisper_dais: { suit: 'shrine', render: (s) => <WhisperDais seed={s} /> },
  shrine_crane: { suit: 'shrine', render: (s) => <CraneShrine seed={s} /> },
  shrine_cloister: { suit: 'shrine', render: (s) => <Cloister seed={s} /> },
  shrine_zenith_hall: { suit: 'shrine', render: (s) => <ZenithHall seed={s} /> },
  academy_star_pavilion: { suit: 'academy', render: (s) => <StarPavilion seed={s} /> },
  academy_chart_house: { suit: 'academy', render: (s) => <ChartHouse seed={s} /> },
  academy_compass_works: { suit: 'academy', render: (s) => <CompassWorks seed={s} /> },
  academy_floatstone_lyceum: { suit: 'academy', render: (s) => <FloatstoneLyceum seed={s} /> },
  academy_aether_tower: { suit: 'academy', render: (s) => <AetherTower seed={s} /> },
  guard_lookout_mast: { suit: 'guard', render: (s) => <LookoutMast seed={s} /> },
  guard_cable_post: { suit: 'guard', render: (s) => <CablePost seed={s} /> },
  guard_gale_battery: { suit: 'guard', render: (s) => <GaleBattery seed={s} /> },
  guard_patrol_dock: { suit: 'guard', render: (s) => <PatrolDock seed={s} /> },
  guard_ironanchor_keep: { suit: 'guard', render: (s) => <IronanchorKeep seed={s} /> },
};
