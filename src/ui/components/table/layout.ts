// 桌面舞台：按视口等比缩放的设计坐标系，以及席位、桌面物件的几何排布。
import { useEffect, useState } from 'react';

/** 设计基准分辨率。舞台在此坐标系内排版，再整体按视口缩放。 */
export const BASE_W = 1600;
export const BASE_H = 900;
export const TOPBAR_H = 56;
export const BAND_H = 236;
/** 视口宽度不大于此值时改用纵向布局，不缩放。 */
export const NARROW_MAX = 900;

export interface Stage {
  narrow: boolean;
  scale: number;
  /** 舞台的设计宽高（缩放前）。 */
  w: number;
  h: number;
}

function measure(): Stage {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (vw <= NARROW_MAX) return { narrow: true, scale: 1, w: vw, h: vh };
  const scale = Math.min(vw / BASE_W, vh / BASE_H);
  return { narrow: false, scale, w: vw / scale, h: vh / scale };
}

export function useStage(): Stage {
  const [st, setSt] = useState(measure);
  useEffect(() => {
    const h = () => setSt(measure());
    window.addEventListener('resize', h);
    return () => window.removeEventListener('resize', h);
  }, []);
  return st;
}

export interface Pt {
  x: number;
  y: number;
}

/** 台词气泡相对席位的方位：始终放在不压住席位、尽量不压住钟序盘的一侧。 */
export type BubbleAt = 'above' | 'above-l' | 'above-r' | 'below' | 'left' | 'right';

export interface TableGeometry {
  center: Pt;
  /** 桌面椭圆（桌沿外缘）的包围盒。 */
  table: { left: number; top: number; width: number; height: number };
  dial: { cx: number; cy: number; size: number };
  seats: Record<number, Pt & { side: 'left' | 'right' | 'top' | 'bottom'; bubble: BubbleAt }>;
  bank: Pt;
  deck: Pt;
  discard: Pt;
  /** 人类城区条（桌沿近侧）。 */
  humanCity: Pt;
  /** 人类“席位”在桌面上的参考点（放钥匙等）。 */
  humanSeat: Pt;
}

const OPP_ANGLES: Record<number, number[]> = {
  1: [270],
  2: [210, 330],
  3: [192, 270, 348],
  4: [182, 240, 300, 358],
  5: [180, 220, 270, 320, 360],
};

/**
 * 计算席位与桌面物件位置。
 * order：除人类外的玩家，按顺时针（从人类左手边开始）排列；观战时为全部玩家。
 */
export function tableGeometry(w: number, h: number, order: number[], spectate: boolean): TableGeometry {
  const zoneTop = TOPBAR_H;
  const zoneBot = spectate ? h - 20 : h - BAND_H;
  const cx = w / 2;
  const cy = spectate ? (zoneTop + zoneBot) / 2 + 6 : (zoneTop + zoneBot) / 2 + 26;
  const rxS = Math.min(w / 2 - 174, 760);
  const ryS = spectate ? (zoneBot - zoneTop) / 2 - 80 : cy - zoneTop - 80;

  const seats: TableGeometry['seats'] = {};
  const angles = spectate ? order.map((_, i) => 90 + (i * 360) / order.length) : OPP_ANGLES[order.length] ?? order.map((_, i) => 180 + (i * 180) / Math.max(1, order.length - 1));
  order.forEach((id, i) => {
    const a = (angles[i] * Math.PI) / 180;
    const x = cx + Math.cos(a) * rxS;
    const y = cy + Math.sin(a) * ryS;
    const side = Math.abs(x - cx) < 80 ? (y < cy ? 'top' : 'bottom') : x < cx ? 'left' : 'right';
    const deg = ((angles[i] % 360) + 360) % 360;
    let bubble: BubbleAt;
    if (deg > 40 && deg < 140) bubble = 'above'; // 下方席位（观战）
    else if (deg >= 140 && deg <= 205) bubble = 'below'; // 左侧席位：下方是空的云海
    else if (deg >= 335 || deg <= 40) bubble = 'below';
    else if (deg > 250 && deg < 290) bubble = 'right'; // 顶部正中
    else {
      // 左上 / 右上：外侧留白够宽时放外侧，否则放上方并靠外对齐
      const room = deg < 270 ? x - 158 : w - x - 158;
      bubble = room >= 214 ? (deg < 270 ? 'left' : 'right') : deg < 270 ? 'above-l' : 'above-r';
    }
    seats[id] = { x, y, side, bubble };
  });

  const tableRx = rxS - 30;
  const tableTop = cy - ryS - 8;
  const tableBottom = spectate ? cy + ryS + 8 : zoneBot + 34;
  const dialSize = Math.min(400, (zoneBot - zoneTop) * 0.575, w * 0.25);
  const dialCy = spectate ? cy : cy + 4;
  const objDx = dialSize / 2 + Math.min(140, rxS * 0.22);
  return {
    center: { x: cx, y: cy },
    table: { left: cx - tableRx, top: tableTop, width: tableRx * 2, height: tableBottom - tableTop },
    dial: { cx, cy: dialCy, size: dialSize },
    seats,
    bank: { x: cx - objDx, y: dialCy + (spectate ? 0 : dialSize * 0.18) },
    deck: { x: cx + objDx - 34, y: dialCy + (spectate ? 0 : dialSize * 0.12) },
    discard: { x: cx + objDx + 62, y: dialCy + (spectate ? 0 : dialSize * 0.12) },
    humanCity: { x: cx, y: zoneBot - 40 },
    humanSeat: { x: cx - 330, y: zoneBot - 36 },
  };
}

/** 钥匙放在持有者席位朝桌心一侧的角上。 */
export function keySpot(g: TableGeometry, holder: number, humanId: number | null): Pt {
  if (holder === humanId || !g.seats[holder]) return g.humanSeat;
  const s = g.seats[holder];
  const upper = s.y < g.center.y - 100;
  if (s.side === 'left') return upper ? { x: s.x + 120, y: s.y + 104 } : { x: s.x + 194, y: s.y - 50 };
  if (s.side === 'right') return upper ? { x: s.x - 120, y: s.y + 104 } : { x: s.x - 194, y: s.y - 50 };
  if (s.side === 'top') return { x: s.x + 194, y: s.y + 30 };
  return { x: s.x + 194, y: s.y - 30 };
}
