// 建筑插画入口：已知 defId 用 buildings/ 下的专属插画；未知 defId 回退到按 suit + defId 哈希组合的程序化建筑。
import type { ReactNode } from 'react';
import type { Suit } from '../engine/types';
import { GOLD, INK, SUIT_COLORS, WINDOW_GLOW, hashString, seededRandom, useSvgId, type SizeProp } from './palette';
import { ArtFrame, CloudPuff, CloudSea, DistantIsle, FloatingIsland, SkyBackdrop } from './scenery';
import { BUILDING_DRAW } from './buildings';
import { MarvelArt, MARVEL_IDS } from './MarvelArt';
import type { MarvelId } from '../engine/types';

export interface BuildingArtProps {
  defId: string;
  suit: Suit;
  size?: SizeProp;
  /** 不画夜空底（透明背景）。 */
  bare?: boolean;
  className?: string;
  title?: string;
}

type Rnd = () => number;

const WALL: Record<Suit, { base: string; shade: string }> = {
  trade: { base: '#ecd9ac', shade: '#c9ae78' },
  shrine: { base: '#dbe9de', shade: '#a9c7b6' },
  academy: { base: '#d3d8ef', shade: '#a2a9cf' },
  guard: { base: '#cdbcb0', shade: '#9c877a' },
  marvel: { base: '#e1d3ee', shade: '#b39ccc' },
};

const SKY_BOTTOM: Record<Suit, string> = {
  trade: '#5a4220',
  shrine: '#123f45',
  academy: '#242f78',
  guard: '#4a1a26',
  marvel: '#3d1f62',
};

type RoofKind = 'gable' | 'dome' | 'spire' | 'eaves' | 'crenel' | 'flat';

const ROOF_POOL: Record<Suit, RoofKind[]> = {
  trade: ['gable', 'gable', 'flat', 'dome'],
  shrine: ['eaves', 'eaves', 'spire', 'dome'],
  academy: ['dome', 'dome', 'spire', 'gable'],
  guard: ['crenel', 'crenel', 'spire', 'gable'],
  marvel: ['dome', 'spire', 'eaves'],
};

const LINE = { stroke: GOLD.base, strokeWidth: 0.9, strokeLinejoin: 'round' as const };

function pick<T>(rnd: Rnd, arr: readonly T[]): T {
  return arr[Math.floor(rnd() * arr.length) % arr.length];
}

interface Peak {
  x: number;
  y: number;
}

/** 画屋顶，返回最高点。 */
function drawRoof(kind: RoofKind, x: number, yTop: number, w: number, color: { base: string; light: string; dark: string }, rnd: Rnd, out: ReactNode[], key: string): Peak {
  const cx = x + w / 2;
  switch (kind) {
    case 'gable': {
      const h = w * (0.45 + rnd() * 0.25);
      out.push(
        <g key={key}>
          <path d={`M${x - 3} ${yTop} L${cx} ${yTop - h} L${x + w + 3} ${yTop} Z`} fill={color.base} {...LINE} />
          <path d={`M${cx} ${yTop - h} L${x + w + 3} ${yTop} L${cx + 2} ${yTop} Z`} fill={color.dark} opacity={0.45} />
          <path d={`M${x + 2} ${yTop - 2.5} L${x + w - 2} ${yTop - 2.5}`} stroke={color.light} strokeWidth={0.6} opacity={0.7} />
        </g>,
      );
      return { x: cx, y: yTop - h };
    }
    case 'dome': {
      const ry = w * (0.38 + rnd() * 0.18);
      out.push(
        <g key={key}>
          <rect x={x - 1} y={yTop - 2.5} width={w + 2} height={2.5} fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.5} />
          <path d={`M${x} ${yTop - 2.5} A${w / 2} ${ry} 0 0 1 ${x + w} ${yTop - 2.5} Z`} fill={color.base} {...LINE} />
          <path d={`M${cx} ${yTop - 2.5 - ry} A${w / 2} ${ry} 0 0 1 ${x + w} ${yTop - 2.5} L${cx + w * 0.1} ${yTop - 2.5} Q${cx + w * 0.18} ${yTop - ry * 0.6} ${cx} ${yTop - 2.5 - ry} Z`} fill={color.dark} opacity={0.4} />
          <path d={`M${cx - w * 0.28} ${yTop - 3} Q${cx - w * 0.22} ${yTop - ry * 0.8} ${cx - 1} ${yTop - ry - 1.5}`} fill="none" stroke={color.light} strokeWidth={0.7} opacity={0.8} />
          <line x1={cx} y1={yTop - 2.5 - ry} x2={cx} y2={yTop - 7 - ry} stroke={GOLD.base} strokeWidth={0.8} />
          <circle cx={cx} cy={yTop - 7.5 - ry} r={1.2} fill={GOLD.light} />
        </g>,
      );
      return { x: cx, y: yTop - 8.5 - ry };
    }
    case 'spire': {
      const h = w * (0.85 + rnd() * 0.4);
      out.push(
        <g key={key}>
          <path d={`M${x - 1.5} ${yTop} L${cx} ${yTop - h} L${x + w + 1.5} ${yTop} Z`} fill={color.base} {...LINE} />
          <path d={`M${cx} ${yTop - h} L${x + w + 1.5} ${yTop} L${cx + 1} ${yTop} Z`} fill={color.dark} opacity={0.45} />
          <path d={`M${x + 1.5} ${yTop - h * 0.25} L${x + w - 1.5} ${yTop - h * 0.25}`} stroke={GOLD.light} strokeWidth={0.8} />
        </g>,
      );
      return { x: cx, y: yTop - h };
    }
    case 'eaves': {
      const h = w * (0.42 + rnd() * 0.2);
      const o = 5;
      out.push(
        <g key={key}>
          <path
            d={`M${x - o} ${yTop - 1} Q${x - 1} ${yTop - 1.5} ${x + 2} ${yTop - h * 0.55} Q${cx - w * 0.1} ${yTop - h * 0.9} ${cx} ${yTop - h} Q${cx + w * 0.1} ${yTop - h * 0.9} ${x + w - 2} ${yTop - h * 0.55} Q${x + w + 1} ${yTop - 1.5} ${x + w + o} ${yTop - 1} L${x + w + o - 2} ${yTop + 1} L${x - o + 2} ${yTop + 1} Z`}
            fill={color.base}
            {...LINE}
          />
          <path d={`M${x - o + 2} ${yTop + 1} L${x + w + o - 2} ${yTop + 1}`} stroke={GOLD.light} strokeWidth={1} />
          <circle cx={x - o + 1} cy={yTop + 2.6} r={1} fill={WINDOW_GLOW} />
          <circle cx={x + w + o - 1} cy={yTop + 2.6} r={1} fill={WINDOW_GLOW} />
          <circle cx={cx} cy={yTop - h - 1.2} r={1.3} fill={GOLD.light} />
        </g>,
      );
      return { x: cx, y: yTop - h - 2.5 };
    }
    case 'crenel': {
      const n = Math.max(3, Math.round(w / 5));
      const mw = w / (n * 2 - 1);
      const merlons: ReactNode[] = [];
      for (let i = 0; i < n; i++) merlons.push(<rect key={i} x={x + i * mw * 2} y={yTop - 4} width={mw} height={4} fill={color.base} {...LINE} strokeWidth={0.6} />);
      out.push(
        <g key={key}>
          <rect x={x - 1} y={yTop - 1} width={w + 2} height={2} fill={color.dark} stroke={GOLD.base} strokeWidth={0.6} />
          {merlons}
        </g>,
      );
      return { x: x + w / 2, y: yTop - 4 };
    }
    case 'flat':
    default: {
      out.push(
        <g key={key}>
          <rect x={x - 1.5} y={yTop - 3} width={w + 3} height={3} fill={color.base} {...LINE} />
          <rect x={x + w * 0.62} y={yTop - 9} width={3.2} height={6} fill={color.dark} stroke={GOLD.base} strokeWidth={0.5} />
          <path d={`M${x + w * 0.62 + 1.6} ${yTop - 10} q-2 -3 1 -5 q3 -2 1 -5`} fill="none" stroke="#c9d3e6" strokeWidth={0.8} opacity={0.6} strokeLinecap="round" />
        </g>,
      );
      return { x: x + w / 2, y: yTop - 3 };
    }
  }
}

function Windows({ x, y, w, h, style, rnd, doorL, doorR, out }: { x: number; y: number; w: number; h: number; style: number; rnd: Rnd; doorL: number; doorR: number; out: ReactNode[] }) {
  const cols = Math.max(1, Math.floor((w - 4) / 7));
  const rows = Math.max(1, Math.floor((h - 4) / 9));
  const cw = (w - 4) / cols;
  const rh = (h - 4) / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + 2 + c * cw + cw / 2;
      const wy = y + 3 + r * rh + rh * 0.4;
      // 门所在位置的底行跳过
      if (r === rows - 1 && wx > doorL - 3 && wx < doorR + 3 && wy > y + h - 14) continue;
      const lit = rnd() > 0.25;
      const fill = lit ? WINDOW_GLOW : '#2a2f4a';
      const k = `w${r}-${c}`;
      if (style === 0) {
        out.push(<path key={k} d={`M${wx - 1.6} ${wy + 2.6} L${wx - 1.6} ${wy - 0.6} A1.6 1.6 0 0 1 ${wx + 1.6} ${wy - 0.6} L${wx + 1.6} ${wy + 2.6} Z`} fill={fill} stroke={INK.line} strokeWidth={0.4} />);
      } else if (style === 1) {
        out.push(<circle key={k} cx={wx} cy={wy} r={1.8} fill={fill} stroke={GOLD.dark} strokeWidth={0.5} />);
      } else if (style === 2) {
        out.push(<rect key={k} x={wx - 0.7} y={wy - 2.2} width={1.4} height={4.6} fill={lit ? WINDOW_GLOW : INK.line} />);
      } else {
        out.push(
          <g key={k}>
            <rect x={wx - 2} y={wy - 1.8} width={4} height={4} fill={fill} stroke={INK.line} strokeWidth={0.4} />
            <path d={`M${wx} ${wy - 1.8} L${wx} ${wy + 2.2} M${wx - 2} ${wy + 0.2} L${wx + 2} ${wy + 0.2}`} stroke={INK.line} strokeWidth={0.4} />
          </g>,
        );
      }
    }
  }
}

function Flag({ x, y, color, rnd }: { x: number; y: number; color: string; rnd: Rnd }) {
  const len = 6 + rnd() * 4;
  const dir = rnd() > 0.5 ? 1 : -1;
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={y - 9} stroke={GOLD.base} strokeWidth={0.8} />
      <path d={`M${x} ${y - 9} Q${x + dir * len * 0.5} ${y - 10.5} ${x + dir * len} ${y - 8} Q${x + dir * len * 0.5} ${y - 7} ${x} ${y - 5.5} Z`} fill={color} stroke={GOLD.light} strokeWidth={0.4} />
    </g>
  );
}

function WindVane({ x, y, r, angle, color }: { x: number; y: number; r: number; angle: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      {[0, 90, 180, 270].map((a) => (
        <path key={a} d={`M0 0 L${r * 0.2} ${-r * 0.25} L${r * 0.25} ${-r} L${-r * 0.1} ${-r} Z`} transform={`rotate(${a})`} fill={color} stroke={GOLD.light} strokeWidth={0.4} />
      ))}
      <circle r={1} fill={GOLD.light} />
    </g>
  );
}

function Balloon({ x, y, color, s = 1 }: { x: number; y: number; color: string; s?: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={6 * s} ry={4 * s} fill={color} stroke={GOLD.light} strokeWidth={0.5} />
      <path d={`M${x - 6 * s} ${y} L${x + 6 * s} ${y}`} stroke={GOLD.dark} strokeWidth={0.4} />
      <path d={`M${x + 6 * s} ${y} l2 -2 l0 4 Z`} fill={color} />
      <path d={`M${x - 2 * s} ${y + 4 * s} L${x - 1.5 * s} ${y + 6 * s} M${x + 2 * s} ${y + 4 * s} L${x + 1.5 * s} ${y + 6 * s}`} stroke={GOLD.dark} strokeWidth={0.4} />
      <rect x={x - 2 * s} y={y + 6 * s} width={4 * s} height={1.8 * s} fill="#7a4a26" />
    </g>
  );
}

/** 程序化建筑的主体绘制（不含背景）。 */
function Building({ defId, suit }: { defId: string; suit: Suit }) {
  const seed = hashString(`${suit}:${defId}`);
  const rnd = seededRandom(seed);
  const col = SUIT_COLORS[suit];
  const wall = WALL[suit];
  const ground = 70;
  const islandW = 30 + rnd() * 6;
  const parts: ReactNode[] = [];
  const back: ReactNode[] = [];
  const front: ReactNode[] = [];

  const roof = pick(rnd, ROOF_POOL[suit]);
  const w = Math.round(20 + rnd() * 12);
  const h = Math.round(16 + rnd() * 12) + (roof === 'crenel' ? 6 : 0);
  const shift = Math.round((rnd() - 0.5) * 8);
  const x = 50 - w / 2 + shift;
  const yTop = ground - h;
  const peaks: Peak[] = [];

  // 侧塔
  const towerRoll = rnd();
  const towerCount = suit === 'guard' ? (towerRoll < 0.35 ? 1 : towerRoll < 0.8 ? 2 : 0) : towerRoll < 0.45 ? 0 : towerRoll < 0.85 ? 1 : 2;
  const sides = towerCount === 2 ? [-1, 1] : towerCount === 1 ? [rnd() > 0.5 ? 1 : -1] : [];
  for (const side of sides) {
    const tw = 7 + Math.round(rnd() * 3);
    const th = h + 5 + Math.round(rnd() * 10);
    const tx = side < 0 ? x - tw + 2 : x + w - 2;
    const ty = ground - th;
    back.push(
      <g key={`t${side}`}>
        <rect x={tx} y={ty} width={tw} height={th} fill={wall.base} {...LINE} />
        <rect x={tx + tw * 0.62} y={ty} width={tw * 0.38} height={th} fill={wall.shade} opacity={0.7} />
        <rect x={tx + tw / 2 - 0.8} y={ty + 4} width={1.6} height={3.6} fill={WINDOW_GLOW} />
        {th > 30 && <rect x={tx + tw / 2 - 0.8} y={ty + 12} width={1.6} height={3.6} fill={WINDOW_GLOW} opacity={0.8} />}
      </g>,
    );
    const troof: RoofKind = suit === 'guard' ? (rnd() > 0.4 ? 'crenel' : 'spire') : suit === 'academy' ? (rnd() > 0.5 ? 'dome' : 'spire') : suit === 'shrine' ? 'spire' : rnd() > 0.5 ? 'spire' : 'gable';
    peaks.push(drawRoof(troof, tx, ty, tw, col, rnd, back, `tr${side}`));
    if (suit === 'guard' && troof === 'crenel') {
      // 烽火盆
      back.push(
        <g key={`fire${side}`}>
          <path d={`M${tx + tw / 2 - 2} ${ty - 4} L${tx + tw / 2 + 2} ${ty - 4} L${tx + tw / 2 + 1} ${ty - 2} L${tx + tw / 2 - 1} ${ty - 2} Z`} fill={GOLD.dark} />
          <path d={`M${tx + tw / 2} ${ty - 10} Q${tx + tw / 2 + 3} ${ty - 6} ${tx + tw / 2 + 1.5} ${ty - 4} L${tx + tw / 2 - 1.5} ${ty - 4} Q${tx + tw / 2 - 3} ${ty - 6} ${tx + tw / 2} ${ty - 10} Z`} fill="#ffb347" />
          <path d={`M${tx + tw / 2} ${ty - 7.5} Q${tx + tw / 2 + 1.3} ${ty - 5.5} ${tx + tw / 2} ${ty - 4} Q${tx + tw / 2 - 1.3} ${ty - 5.5} ${tx + tw / 2} ${ty - 7.5} Z`} fill="#fff0b0" />
        </g>,
      );
    }
  }

  // 侧翼：无塔一侧可能接一座矮房
  const wingSide = sides.length < 2 && rnd() > 0.35 ? (sides[0] === 1 ? -1 : sides[0] === -1 ? 1 : rnd() > 0.5 ? 1 : -1) : 0;
  if (wingSide) {
    const ww = 10 + Math.round(rnd() * 5);
    const wh = Math.round(h * (0.45 + rnd() * 0.2));
    const wx = wingSide < 0 ? x - ww + 1 : x + w - 1;
    const wy = ground - wh;
    back.push(
      <g key="wing">
        <rect x={wx} y={wy} width={ww} height={wh} fill={wall.shade} {...LINE} />
        <rect x={wx + ww / 2 - 1.2} y={wy + wh * 0.35} width={2.4} height={3} fill={WINDOW_GLOW} stroke={INK.line} strokeWidth={0.3} />
      </g>,
    );
    const wr: RoofKind = suit === 'guard' ? 'crenel' : rnd() > 0.5 ? 'gable' : 'flat';
    drawRoof(wr, wx, wy, ww, { base: col.dark, light: col.base, dark: INK.line }, rnd, back, 'wingroof');
  }
  // 岛上树木与灯柱
  const occupiedL = sides.includes(-1) || wingSide === -1;
  const occupiedR = sides.includes(1) || wingSide === 1;
  const treeColor = suit === 'shrine' ? '#3fae8a' : suit === 'guard' ? '#5a8a5a' : '#4f9a6a';
  const propSpots: number[] = [];
  if (!occupiedL && x - 8 > 50 - islandW + 2) propSpots.push(x - 6);
  if (!occupiedR && x + w + 8 < 50 + islandW - 2) propSpots.push(x + w + 6);
  propSpots.forEach((px, i) => {
    if (rnd() > 0.5) {
      const r = 3.2 + rnd() * 2;
      front.push(
        <g key={`tree${i}`}>
          <rect x={px - 0.6} y={ground - r - 2} width={1.2} height={r + 2} fill="#6a4a2a" />
          <circle cx={px} cy={ground - r - 3} r={r} fill={treeColor} stroke={GOLD.dark} strokeWidth={0.5} />
          <circle cx={px - r * 0.35} cy={ground - r * 1.4 - 3} r={r * 0.35} fill="#fff" opacity={0.18} />
        </g>,
      );
    } else {
      front.push(
        <g key={`lamp${i}`}>
          <line x1={px} y1={ground} x2={px} y2={ground - 9} stroke="#3e2416" strokeWidth={0.8} />
          <rect x={px - 1.3} y={ground - 11.5} width={2.6} height={3} fill={WINDOW_GLOW} stroke={GOLD.dark} strokeWidth={0.4} />
          <circle cx={px} cy={ground - 10} r={3.5} fill={WINDOW_GLOW} opacity={0.2} />
        </g>,
      );
    }
  });

  // 主体
  parts.push(
    <g key="body">
      <rect x={x} y={yTop} width={w} height={h} fill={wall.base} {...LINE} />
      <rect x={x + w * 0.72} y={yTop} width={w * 0.28} height={h} fill={wall.shade} opacity={0.75} />
      <path d={`M${x} ${ground - 3} L${x + w} ${ground - 3}`} stroke={wall.shade} strokeWidth={1} />
    </g>,
  );
  // 门
  const dw = 5 + Math.round(rnd() * 2);
  const dh = 7 + Math.round(rnd() * 3);
  const dx = x + w / 2 - dw / 2 + (w > 26 ? Math.round((rnd() - 0.5) * 6) : 0);
  parts.push(
    <path key="door" d={`M${dx} ${ground} L${dx} ${ground - dh + dw / 2} A${dw / 2} ${dw / 2} 0 0 1 ${dx + dw} ${ground - dh + dw / 2} L${dx + dw} ${ground} Z`} fill="#4a2c1a" stroke={GOLD.base} strokeWidth={0.7} />,
  );
  Windows({ x, y: yTop, w: w * 0.92, h, style: suit === 'guard' ? (rnd() > 0.5 ? 2 : 0) : Math.floor(rnd() * 4), rnd, doorL: dx, doorR: dx + dw, out: parts });

  peaks.push(drawRoof(roof, x, yTop, w, col, rnd, parts, 'roof'));

  // 颜色特征
  if (suit === 'trade') {
    // 条纹雨棚
    const aw = dw + 8;
    const ax = dx + dw / 2 - aw / 2;
    const ay = ground - dh - 2.5;
    const stripes: ReactNode[] = [];
    const n = 5;
    for (let i = 0; i < n; i++) {
      stripes.push(<path key={i} d={`M${ax + (i * aw) / n} ${ay} L${ax + ((i + 1) * aw) / n} ${ay} L${ax + ((i + 1) * aw) / n + 0.6} ${ay + 3.5} L${ax + (i * aw) / n + 0.6} ${ay + 3.5} Z`} fill={i % 2 ? '#fff3d6' : col.base} />);
    }
    front.push(
      <g key="awning">
        {stripes}
        <path d={`M${ax} ${ay} L${ax + aw} ${ay} L${ax + aw + 0.6} ${ay + 3.5} L${ax + 0.6} ${ay + 3.5} Z`} fill="none" stroke={GOLD.dark} strokeWidth={0.5} />
      </g>,
    );
    // 货箱
    const side = rnd() > 0.5 ? 1 : -1;
    const bx = side > 0 ? x + w + 3 : x - 11;
    if (!sides.includes(side)) {
      front.push(
        <g key="crates">
          <rect x={bx} y={ground - 5} width={5} height={5} fill="#a8743f" stroke={GOLD.dark} strokeWidth={0.5} />
          <rect x={bx + 5} y={ground - 4} width={4} height={4} fill="#c48a4c" stroke={GOLD.dark} strokeWidth={0.5} />
          <rect x={bx + 1} y={ground - 9} width={4} height={4} fill="#c48a4c" stroke={GOLD.dark} strokeWidth={0.5} />
        </g>,
      );
    }
    // 招牌金币
    front.push(
      <g key="sign">
        <line x1={x + 2} y1={yTop + 5} x2={x - 3} y2={yTop + 5} stroke={GOLD.dark} strokeWidth={0.7} />
        <circle cx={x - 3} cy={yTop + 8.5} r={2.6} fill={GOLD.base} stroke={GOLD.light} strokeWidth={0.5} />
      </g>,
    );
    if (rnd() > 0.45) back.push(<Balloon key="balloon" x={rnd() > 0.5 ? 20 : 80} y={22 + rnd() * 10} color={col.base} />);
  } else if (suit === 'shrine') {
    const top = peaks.reduce((a, b) => (b.y < a.y ? b : a));
    const onRoof = rnd() > 0.4;
    if (onRoof) {
      back.push(<line key="vp" x1={top.x} y1={top.y} x2={top.x} y2={top.y - 6} stroke={GOLD.base} strokeWidth={0.8} />);
      front.push(<WindVane key="vane" x={top.x} y={top.y - 7} r={7} angle={rnd() * 90} color={col.light} />);
      peaks.length = 0;
    } else {
      const vx = rnd() > 0.5 ? 18 : 82;
      back.push(<line key="vp" x1={vx} y1={ground} x2={vx} y2={ground - 22} stroke="#8a6a44" strokeWidth={1.2} />);
      front.push(<WindVane key="vane" x={vx} y={ground - 23} r={8} angle={rnd() * 90} color={col.light} />);
    }
    // 风铃
    front.push(
      <g key="chimes">
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <line x1={x + 3 + i * 2.4} y1={yTop + 1} x2={x + 3 + i * 2.4} y2={yTop + 4 + i} stroke={GOLD.light} strokeWidth={0.4} />
            <rect x={x + 2.4 + i * 2.4} y={yTop + 4 + i} width={1.2} height={2} fill={col.light} />
          </g>
        ))}
      </g>,
    );
    // 墙上旋纹
    const sx = x + w * 0.36;
    const sy = yTop + h * 0.35;
    if (h > 18) front.push(<path key="spiral" d={`M${sx + 3} ${sy} A3 3 0 1 1 ${sx} ${sy - 3} A2 2 0 1 1 ${sx - 1.5} ${sy + 0.5}`} fill="none" stroke={col.dark} strokeWidth={0.9} strokeLinecap="round" />);
  } else if (suit === 'academy') {
    const top = peaks[peaks.length - 1];
    if (roof === 'dome' || rnd() > 0.5) {
      const ang = -30 - rnd() * 30;
      front.push(
        <g key="scope" transform={`translate(${top.x} ${top.y + 6}) rotate(${ang})`}>
          <rect x={0} y={-1.6} width={14} height={3.2} fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.5} />
          <rect x={12} y={-2.2} width={3} height={4.4} fill={GOLD.light} stroke={GOLD.dark} strokeWidth={0.5} />
        </g>,
      );
    }
    // 轨道仪
    const ox = rnd() > 0.5 ? 18 : 82;
    const oy = 18 + rnd() * 12;
    back.push(
      <g key="orrery">
        <ellipse cx={ox} cy={oy} rx={8} ry={3} fill="none" stroke={col.light} strokeWidth={0.6} opacity={0.8} transform={`rotate(-20 ${ox} ${oy})`} />
        <circle cx={ox} cy={oy} r={2.2} fill={GOLD.light} />
        <circle cx={ox + 7} cy={oy - 3} r={1} fill={col.light} />
      </g>,
    );
    if (h > 18) {
      const sx = x + w * 0.36;
      const sy = yTop + 5;
      front.push(<path key="star" d={`M${sx} ${sy - 2.5} L${sx + 0.8} ${sy - 0.8} L${sx + 2.5} ${sy} L${sx + 0.8} ${sy + 0.8} L${sx} ${sy + 2.5} L${sx - 0.8} ${sy + 0.8} L${sx - 2.5} ${sy} L${sx - 0.8} ${sy - 0.8} Z`} fill={col.dark} />);
    }
  } else if (suit === 'guard') {
    const sx = x + w * 0.36;
    const sy = yTop + Math.min(8, h * 0.35);
    front.push(
      <g key="shield">
        <path d={`M${sx - 3} ${sy - 3} L${sx + 3} ${sy - 3} L${sx + 3} ${sy + 0.5} Q${sx + 3} ${sy + 3.5} ${sx} ${sy + 4.5} Q${sx - 3} ${sy + 3.5} ${sx - 3} ${sy + 0.5} Z`} fill={col.base} stroke={GOLD.light} strokeWidth={0.6} />
        <path d={`M${sx} ${sy - 2} L${sx} ${sy + 3}`} stroke={GOLD.light} strokeWidth={0.6} />
      </g>,
    );
    // 垂挂旗
    const bx = x + w * 0.62;
    if (w > 22)
      front.push(
        <path key="banner" d={`M${bx} ${yTop + 2} L${bx + 4} ${yTop + 2} L${bx + 4} ${yTop + 11} L${bx + 2} ${yTop + 9} L${bx} ${yTop + 11} Z`} fill={col.base} stroke={GOLD.base} strokeWidth={0.5} />,
      );
  }

  // 旗帜
  if (peaks.length && rnd() > 0.25) {
    const top = peaks.reduce((a, b) => (b.y < a.y ? b : a));
    front.push(<Flag key="flag" x={top.x} y={top.y} color={col.base} rnd={rnd} />);
  }

  return (
    <g transform="translate(50 76) scale(1.16) translate(-50 -76)">
      <FloatingIsland top={ground} halfWidth={islandW} seed={seed} crystal={col.base} />
      {back}
      {parts}
      {front}
    </g>
  );
}

/** 建筑插画。奇观 defId（等于 MarvelId 或以其结尾）自动改用 MarvelArt；常规建筑按 defId 取专属插画，未知 defId 程序化生成。 */
export function BuildingArt({ defId, suit, size = 120, bare = false, className, title }: BuildingArtProps) {
  const id = useSvgId('bld');
  if (suit === 'marvel') {
    const m = MARVEL_IDS.find((mid) => defId === mid || defId.endsWith(mid));
    if (m) return <MarvelArt id={m as MarvelId} size={size} bare={bare} className={className} title={title} />;
  }
  const seed = hashString(defId);
  const draw = BUILDING_DRAW[defId];
  if (draw) {
    return (
      <ArtFrame id={id} suit={draw.suit} seed={seed} size={size} bare={bare} className={className} label={title ?? defId}>
        {draw.render(seed)}
      </ArtFrame>
    );
  }
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} role="img" aria-label={title ?? defId} preserveAspectRatio="xMidYMid slice">
      {!bare && <SkyBackdrop id={id} bottom={SKY_BOTTOM[suit]} seed={seed} glow={SUIT_COLORS[suit].base} />}
      {!bare && (
        <g>
          <DistantIsle x={14 + (seed % 7)} y={44} s={0.9} />
          <DistantIsle x={84 - (seed % 5)} y={36} s={0.6} opacity={0.45} />
          <CloudPuff x={22} y={86} s={1.2} opacity={0.25} />
        </g>
      )}
      <Building defId={defId} suit={suit} />
      {!bare && <CloudSea y={94} opacity={0.4} />}
      {!bare && <CloudPuff x={82} y={98} s={1.4} opacity={0.4} />}
    </svg>
  );
}
