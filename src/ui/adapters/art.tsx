// 美术适配层：包装 src/art 的 SVG 组件。尺寸由 CSS 控制（svg 填满容器）。
import type { RoleId } from '../../engine/types';
import { BuildingArt as ArtBuilding, NpcPortrait as ArtNpc, RolePortrait as ArtRole, TableBackground as ArtTable } from '../../art';
import { getBuildingDef } from './engine';

export function RolePortrait({ role, silenced, variant, showLabel, animated, size }: { role: RoleId; silenced?: boolean; variant?: 'badge' | 'card'; showLabel?: boolean; animated?: boolean; size?: number | string }) {
  return <ArtRole role={role} silenced={silenced} variant={variant} showLabel={showLabel} animated={animated} size={size} />;
}

export function BuildingArt({ defId, size }: { defId: string; size?: number | string }) {
  let suit: ReturnType<typeof getBuildingDef>['suit'] = 'trade';
  try { suit = getBuildingDef(defId).suit; } catch { /* 未知 defId 按商埠绘制 */ }
  return <ArtBuilding defId={defId} suit={suit} size={size} />;
}

export function NpcPortrait({ id, speaking, mood, size }: { id: string; speaking?: boolean; mood?: 'neutral' | 'happy' | 'angry' | 'smug'; size?: number | string }) {
  return <ArtNpc id={id} speaking={speaking} mood={mood} size={size} />;
}

export function TableBackground() {
  return <ArtTable />;
}
