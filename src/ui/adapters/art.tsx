// 美术适配层：包装 src/art 的 SVG 组件。尺寸由 CSS 控制（svg 填满容器）。
import type { RoleId } from '../../engine/types';
import { BuildingArt as ArtBuilding, NpcPortrait as ArtNpc, RolePortrait as ArtRole, TableBackground as ArtTable } from '../../art';
import { getBuildingDef } from './engine';

export function RolePortrait({ role, silenced }: { role: RoleId; silenced?: boolean }) {
  return <ArtRole role={role} silenced={silenced} />;
}

export function BuildingArt({ defId }: { defId: string }) {
  let suit: ReturnType<typeof getBuildingDef>['suit'] = 'trade';
  try { suit = getBuildingDef(defId).suit; } catch { /* 未知 defId 按商埠绘制 */ }
  return <ArtBuilding defId={defId} suit={suit} />;
}

export function NpcPortrait({ id }: { id: string }) {
  return <ArtNpc id={id} />;
}

export function TableBackground() {
  return <ArtTable />;
}
