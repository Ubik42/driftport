// 专属建筑插画的绘制原语。统一约定：
// - 画幅 100×80；主光为左上月光：正面亮、右侧面背光，左上边缘有冷色月光描边。
// - 体块用"正面 + 向右上退去的侧面"的斜二测，退深比例 0.5。
// - 描线用深墨色细线；窗与灯为暖光，并配一圈径向渐变柔光。
import type { ReactNode } from 'react';
import { useArt } from '../scenery';

export const INKL = '#1d1428';
export const LW = 0.55;
export const ln = { stroke: INKL, strokeWidth: LW, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
export const thin = { stroke: INKL, strokeWidth: 0.4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

export const WOOD = { base: '#8a5a32', light: '#b98552', dark: '#553420' } as const;
export const STONE = { base: '#b7b0c4', light: '#dcd6e6', dark: '#7d7592', side: '#857d9a' } as const;
export const IRON = { base: '#666b7c', light: '#a7adbd', dark: '#383b48' } as const;
export const BRASS = { base: '#d8b25c', light: '#f6e2a0', dark: '#8c6a29' } as const;
export const LIT = '#ffd987';
export const LIT_HI = '#fff3c8';
export const MOONRIM = '#eef2ff';

/** 斜二测侧面的上抬量。 */
export const DY = 0.5;

/** 暖光柔光圈。 */
export function Glow({ x, y, r, o = 1 }: { x: number; y: number; r: number; o?: number }) {
  const { u } = useArt();
  return <circle cx={x} cy={y} r={r} fill={u('glow')} opacity={o} />;
}

/** 冷色（本色系）柔光圈。 */
export function CoolGlow({ x, y, r, o = 1 }: { x: number; y: number; r: number; o?: number }) {
  const { u } = useArt();
  return <circle cx={x} cy={y} r={r} fill={u('cool')} opacity={o} />;
}

export interface BlockProps {
  x: number;
  y: number;
  w: number;
  h: number;
  d?: number;
  fill?: string;
  side?: string;
  top?: string | false;
  rim?: boolean;
}

/** 体块：正面 + 右侧退深面（+ 可选顶面）。 */
export function Block({ x, y, w, h, d = 4, fill, side, top = false, rim = true }: BlockProps) {
  const { u, tone } = useArt();
  const dy = d * DY;
  return (
    <g>
      {d > 0 && <path d={`M${x + w} ${y} l${d} ${-dy} v${h} l${-d} ${dy} Z`} fill={side ?? tone.side} {...ln} />}
      {top && d > 0 && <path d={`M${x} ${y} l${d} ${-dy} h${w} l${-d} ${dy} Z`} fill={top} {...ln} />}
      <rect x={x} y={y} width={w} height={h} fill={fill ?? u('wall')} {...ln} />
      {rim && <path d={`M${x + 0.45} ${y + h - 0.8} V${y + 0.45} H${x + w * 0.7}`} fill="none" stroke={MOONRIM} strokeWidth={0.45} opacity={0.6} />}
    </g>
  );
}

/** 山墙朝前的坡顶：正面三角为墙色，右坡为屋顶色。返回的屋脊点在 (x+w/2, y-h)。 */
export function GableEnd({ x, y, w, h, d = 4, o = 1.4, wall, roof }: { x: number; y: number; w: number; h: number; d?: number; o?: number; wall?: string; roof?: string }) {
  const { u, tone } = useArt();
  const cx = x + w / 2;
  const dy = d * DY;
  const slopeR = `M${cx} ${y - h} l${d} ${-dy} L${x + w + o + d} ${y + 0.8 - dy} L${x + w + o} ${y + 0.8} Z`;
  return (
    <g>
      <path d={slopeR} fill={roof ?? tone.roofSide} {...ln} />
      <path d={`M${x} ${y} L${cx} ${y - h + 0.6} L${x + w} ${y} Z`} fill={wall ?? u('wall')} {...ln} />
      <path d={`M${x - o} ${y + 0.8} L${cx} ${y - h} L${x + w + o} ${y + 0.8}`} fill="none" stroke={roof ?? tone.roof} strokeWidth={1.5} strokeLinejoin="round" />
      <path d={`M${x - o} ${y + 0.8} L${cx} ${y - h} L${x + w + o} ${y + 0.8}`} fill="none" stroke={INKL} strokeWidth={0.35} strokeLinejoin="round" transform="translate(0 0.9)" opacity={0.6} />
      <path d={`M${x - o + 0.6} ${y} L${cx} ${y - h - 0.4}`} fill="none" stroke={MOONRIM} strokeWidth={0.4} opacity={0.7} />
    </g>
  );
}

/** 坡面朝前的四坡/两坡顶。 */
export function HipRoof({ x, y, w, h, d = 4, o = 1.5, inset, fill, side }: { x: number; y: number; w: number; h: number; d?: number; o?: number; inset?: number; fill?: string; side?: string }) {
  const { u, tone } = useArt();
  const i = inset ?? Math.min(w * 0.22, h * 0.9);
  const dy = d * DY;
  return (
    <g>
      <path d={`M${x + w + o} ${y} l${d} ${-dy} L${x + w - i + d} ${y - h - dy} L${x + w - i} ${y - h} Z`} fill={side ?? tone.roofSide} {...ln} />
      <path d={`M${x + i} ${y - h} l${d} ${-dy} H${x + w - i + d} L${x + w - i} ${y - h} Z`} fill={tone.roofSide} opacity={0.9} {...ln} />
      <path d={`M${x - o} ${y} L${x + w + o} ${y} L${x + w - i} ${y - h} L${x + i} ${y - h} Z`} fill={fill ?? u('roof')} {...ln} />
      <path d={`M${x - o + 0.8} ${y - 0.6} L${x + i + 0.3} ${y - h + 0.4} L${x + w - i - 1} ${y - h + 0.4}`} fill="none" stroke={MOONRIM} strokeWidth={0.4} opacity={0.65} />
      {h > 4 && <path d={`M${x - o * 0.4} ${y - h * 0.38} H${x + w + o * 0.4}`} stroke={tone.roofSide} strokeWidth={0.35} opacity={0.45} transform={`scale(1 1)`} />}
    </g>
  );
}

/** 尖锥顶（塔尖）。 */
export function Spire({ cx, y, w, h, fill, side, finial = true }: { cx: number; y: number; w: number; h: number; fill?: string; side?: string; finial?: boolean }) {
  const { u, tone } = useArt();
  return (
    <g>
      <path d={`M${cx - w / 2} ${y} L${cx} ${y - h} L${cx + w / 2} ${y} Z`} fill={fill ?? u('roof')} {...ln} />
      <path d={`M${cx} ${y - h} L${cx + w / 2} ${y} L${cx + w * 0.12} ${y} Z`} fill={side ?? tone.roofSide} opacity={0.75} />
      <path d={`M${cx - w / 2 + 0.6} ${y - 0.5} L${cx - 0.2} ${y - h + 1}`} stroke={MOONRIM} strokeWidth={0.4} opacity={0.7} />
      {finial && (
        <g>
          <line x1={cx} y1={y - h} x2={cx} y2={y - h - 3} stroke={BRASS.base} strokeWidth={0.6} />
          <circle cx={cx} cy={y - h - 3.3} r={0.8} fill={BRASS.light} />
        </g>
      )}
    </g>
  );
}

/** 穹顶（含底环与顶灯笼）。 */
export function Dome({ cx, y, r, ry, fill, finial = true }: { cx: number; y: number; r: number; ry?: number; fill?: string; finial?: boolean }) {
  const { u, tone } = useArt();
  const h = ry ?? r * 0.9;
  return (
    <g>
      <path d={`M${cx - r} ${y} A${r} ${h} 0 0 1 ${cx + r} ${y} Z`} fill={fill ?? u('roof')} {...ln} />
      <path d={`M${cx + r * 0.15} ${y - h} A${r} ${h} 0 0 1 ${cx + r} ${y} L${cx + r * 0.35} ${y} Q${cx + r * 0.42} ${y - h * 0.6} ${cx + r * 0.15} ${y - h} Z`} fill={tone.roofSide} opacity={0.45} />
      <path d={`M${cx - r * 0.72} ${y - 0.6} Q${cx - r * 0.66} ${y - h * 0.78} ${cx - r * 0.08} ${y - h * 0.98}`} fill="none" stroke={MOONRIM} strokeWidth={0.55} opacity={0.75} strokeLinecap="round" />
      {[-0.5, 0, 0.5].map((f) => (
        <path key={f} d={`M${cx + f * r * 0.55} ${y - h * 0.98 + Math.abs(f) * h * 0.2} Q${cx + f * r * 1.05} ${y - h * 0.45} ${cx + f * r * 1.15} ${y}`} fill="none" stroke={INKL} strokeWidth={0.3} opacity={0.35} />
      ))}
      <rect x={cx - r - 0.8} y={y - 0.2} width={2 * r + 1.6} height={1.8} fill={BRASS.base} {...thin} />
      {finial && (
        <g>
          <rect x={cx - 1.2} y={y - h - 2.4} width={2.4} height={2.6} fill={LIT} {...thin} />
          <path d={`M${cx - 1.8} ${y - h - 2.4} L${cx} ${y - h - 4.4} L${cx + 1.8} ${y - h - 2.4} Z`} fill={BRASS.base} {...thin} />
          <line x1={cx} y1={y - h - 4.4} x2={cx} y2={y - h - 6.4} stroke={BRASS.base} strokeWidth={0.5} />
        </g>
      )}
    </g>
  );
}

/** 飞檐屋顶（风祠用）：两端上翘。 */
export function Eaves({ cx, y, w, h, flare = 3, fill, ridge = true }: { cx: number; y: number; w: number; h: number; flare?: number; fill?: string; ridge?: boolean }) {
  const { u, tone } = useArt();
  const l = cx - w / 2;
  const r = cx + w / 2;
  const d = `M${l - flare * 0.4} ${y - flare} Q${l + w * 0.08} ${y + 0.4} ${l + w * 0.2} ${y - h * 0.35} Q${cx - w * 0.12} ${y - h * 0.95} ${cx} ${y - h} Q${cx + w * 0.12} ${y - h * 0.95} ${r - w * 0.2} ${y - h * 0.35} Q${r - w * 0.08} ${y + 0.4} ${r + flare * 0.4} ${y - flare} L${r - w * 0.04} ${y + 1.4} L${l + w * 0.04} ${y + 1.4} Z`;
  return (
    <g>
      <path d={d} fill={fill ?? u('roof')} {...ln} />
      <path d={`M${cx + w * 0.06} ${y - h + 0.3} Q${r - w * 0.18} ${y - h * 0.3} ${r - w * 0.05} ${y + 1.3} L${cx + w * 0.2} ${y + 1.3} Z`} fill={tone.roofSide} opacity={0.4} />
      <path d={`M${l + w * 0.04} ${y + 1.4} L${r - w * 0.04} ${y + 1.4}`} stroke={BRASS.base} strokeWidth={0.8} />
      <path d={`M${l + w * 0.1} ${y - 0.6} Q${l + w * 0.22} ${y - h * 0.4} ${cx - w * 0.05} ${y - h * 0.92}`} fill="none" stroke={MOONRIM} strokeWidth={0.45} opacity={0.7} />
      {ridge && <circle cx={cx} cy={y - h - 0.8} r={0.9} fill={BRASS.light} {...thin} />}
      <circle cx={l - flare * 0.4} cy={y - flare - 0.3} r={0.55} fill={BRASS.light} />
      <circle cx={r + flare * 0.4} cy={y - flare - 0.3} r={0.55} fill={BRASS.light} />
    </g>
  );
}

/** 暖光窗：arch=拱窗；mullion=十字窗棂。 */
export function Win({ x, y, w = 2.6, h = 3.6, arch = true, lit = true, mullion = false, glow = true }: { x: number; y: number; w?: number; h?: number; arch?: boolean; lit?: boolean; mullion?: boolean; glow?: boolean }) {
  const r = w / 2;
  const d = arch ? `M${x} ${y + h} L${x} ${y + r} A${r} ${r} 0 0 1 ${x + w} ${y + r} L${x + w} ${y + h} Z` : `M${x} ${y} H${x + w} V${y + h} H${x} Z`;
  return (
    <g>
      {lit && glow && <Glow x={x + w / 2} y={y + h / 2} r={Math.max(w, h) * 1.2} o={0.55} />}
      <path d={d} fill={lit ? LIT : '#2b2846'} {...thin} />
      {lit && <path d={`M${x + w * 0.25} ${y + h * 0.9} V${y + r * 0.9}`} stroke={LIT_HI} strokeWidth={Math.min(0.6, w * 0.25)} opacity={0.9} />}
      {mullion && <path d={`M${x + w / 2} ${y + (arch ? 0.3 : 0)} V${y + h} M${x} ${y + h * 0.55} H${x + w}`} stroke={INKL} strokeWidth={0.3} />}
      <line x1={x - 0.4} y1={y + h + 0.3} x2={x + w + 0.4} y2={y + h + 0.3} stroke={INKL} strokeWidth={0.5} opacity={0.7} />
    </g>
  );
}

/** 拱门（底边在 y）。 */
export function Door({ x, y, w = 4, h = 6, lit = false }: { x: number; y: number; w?: number; h?: number; lit?: boolean }) {
  const r = w / 2;
  return (
    <g>
      {lit && <Glow x={x + r} y={y - h / 2} r={h * 0.9} o={0.6} />}
      <path d={`M${x} ${y} L${x} ${y - h + r} A${r} ${r} 0 0 1 ${x + w} ${y - h + r} L${x + w} ${y} Z`} fill={lit ? '#ffbe5c' : WOOD.dark} {...ln} />
      {!lit && <path d={`M${x + r} ${y - h + 0.4} V${y}`} stroke={INKL} strokeWidth={0.3} opacity={0.6} />}
      {!lit && <circle cx={x + r + 0.8} cy={y - h * 0.4} r={0.3} fill={BRASS.light} />}
    </g>
  );
}

/** 挂灯笼（悬挂点在 x,y）。 */
export function Lantern({ x, y, s = 1, cord = 1.5 }: { x: number; y: number; s?: number; cord?: number }) {
  return (
    <g>
      <Glow x={x} y={y + cord + 1.6 * s} r={4.5 * s} o={0.75} />
      <line x1={x} y1={y} x2={x} y2={y + cord} stroke={INKL} strokeWidth={0.3} />
      <rect x={x - 1 * s} y={y + cord} width={2 * s} height={2.8 * s} rx={0.6 * s} fill={LIT} {...thin} />
      <path d={`M${x - 1.2 * s} ${y + cord} H${x + 1.2 * s}`} stroke={BRASS.dark} strokeWidth={0.5} />
    </g>
  );
}

/** 灯柱（底在 y）。 */
export function LampPost({ x, y, h = 9 }: { x: number; y: number; h?: number }) {
  return (
    <g>
      <Glow x={x} y={y - h - 0.5} r={4.5} o={0.8} />
      <line x1={x} y1={y} x2={x} y2={y - h} stroke={INKL} strokeWidth={0.7} />
      <rect x={x - 1} y={y - h - 2.2} width={2} height={2.6} fill={LIT} {...thin} />
      <path d={`M${x - 1.4} ${y - h - 2.2} L${x} ${y - h - 3.4} L${x + 1.4} ${y - h - 2.2} Z`} fill={BRASS.dark} />
    </g>
  );
}

/** 随风向右飘的燕尾旗（旗杆顶在 x,y）。 */
export function Pennant({ x, y, len = 9, wid = 3, color, pole = 6, tail = true }: { x: number; y: number; len?: number; wid?: number; color?: string; pole?: number; tail?: boolean }) {
  const { tone } = useArt();
  const c = color ?? tone.roof;
  const d = tail
    ? `M${x} ${y} Q${x + len * 0.5} ${y - 1.2} ${x + len} ${y + 0.4} L${x + len * 0.78} ${y + wid * 0.55} L${x + len} ${y + wid + 0.2} Q${x + len * 0.5} ${y + wid - 0.4} ${x} ${y + wid} Z`
    : `M${x} ${y} Q${x + len * 0.5} ${y - 1} ${x + len} ${y + wid * 0.5} Q${x + len * 0.5} ${y + wid} ${x} ${y + wid} Z`;
  return (
    <g>
      {pole > 0 && <line x1={x} y1={y - 0.8} x2={x} y2={y + pole} stroke={BRASS.dark} strokeWidth={0.6} />}
      <circle cx={x} cy={y - 1} r={0.55} fill={BRASS.light} />
      <path d={d} fill={c} {...thin} />
      <path d={`M${x + 0.5} ${y + 0.5} Q${x + len * 0.5} ${y - 0.5} ${x + len * 0.9} ${y + 0.8}`} fill="none" stroke="#fff" strokeWidth={0.35} opacity={0.5} />
    </g>
  );
}

/** 木箱。 */
export function Crate({ x, y, s = 3 }: { x: number; y: number; s?: number }) {
  return (
    <g>
      <rect x={x} y={y - s} width={s} height={s} fill={WOOD.light} {...thin} />
      <path d={`M${x} ${y - s} L${x + s} ${y} M${x + s} ${y - s} L${x} ${y}`} stroke={WOOD.dark} strokeWidth={0.3} />
      <path d={`M${x + s} ${y - s} l${s * 0.35} ${-s * 0.18} v${s} l${-s * 0.35} ${s * 0.18} Z`} fill={WOOD.base} {...thin} />
    </g>
  );
}

/** 圆冠树（底在 y）。 */
export function Tree({ x, y, r = 3.5, color = '#3c8e6c', dark = '#235a48' }: { x: number; y: number; r?: number; color?: string; dark?: string }) {
  return (
    <g>
      <rect x={x - 0.5} y={y - r - 1.5} width={1} height={r + 1.5} fill={WOOD.dark} />
      <circle cx={x} cy={y - r - 2} r={r} fill={color} {...thin} />
      <path d={`M${x + r * 0.2} ${y - r * 2 - 1.6} A${r} ${r} 0 0 1 ${x + r} ${y - r - 2} A${r} ${r} 0 0 1 ${x + r * 0.1} ${y - 2.2} Q${x + r * 0.6} ${y - r - 2} ${x + r * 0.2} ${y - r * 2 - 1.6} Z`} fill={dark} opacity={0.55} />
      <circle cx={x - r * 0.4} cy={y - r - 2 - r * 0.4} r={r * 0.32} fill="#fff" opacity={0.2} />
    </g>
  );
}

/** 柏树（尖冠）。 */
export function Cypress({ x, y, h = 9, w = 3, color = '#2f7a62' }: { x: number; y: number; h?: number; w?: number; color?: string }) {
  return (
    <g>
      <path d={`M${x} ${y - h} Q${x + w * 0.7} ${y - h * 0.5} ${x + w / 2} ${y} L${x - w / 2} ${y} Q${x - w * 0.7} ${y - h * 0.5} ${x} ${y - h} Z`} fill={color} {...thin} />
      <path d={`M${x} ${y - h} Q${x + w * 0.7} ${y - h * 0.5} ${x + w / 2} ${y} L${x + 0.2} ${y} Z`} fill="#1c4a3c" opacity={0.5} />
    </g>
  );
}

/** 风线（从左吹来）。 */
export function WindLines({ lines, color = '#dfe8ff', o = 0.55, w = 0.6 }: { lines: string[]; color?: string; o?: number; w?: number }) {
  return (
    <g fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o}>
      {lines.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </g>
  );
}

/** 四芒星闪点。 */
export function Sparkle({ x, y, r, fill = '#fff6d8', o = 1 }: { x: number; y: number; r: number; fill?: string; o?: number }) {
  const k = r * 0.22;
  return <path d={`M${x} ${y - r} L${x + k} ${y - k} L${x + r} ${y} L${x + k} ${y + k} L${x} ${y + r} L${x - k} ${y + k} L${x - r} ${y} L${x - k} ${y - k} Z`} fill={fill} opacity={o} />;
}

/** 细绳/缆绳（二次曲线下垂）。 */
export function Rope({ x1, y1, x2, y2, sag = 2, color = INKL, w = 0.35, o = 0.85 }: { x1: number; y1: number; x2: number; y2: number; sag?: number; color?: string; w?: number; o?: number }) {
  return <path d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={w} opacity={o} strokeLinecap="round" />;
}

/** 云团（平底）。 */
export function Cloud({ x, y, s = 1, o = 1, fill }: { x: number; y: number; s?: number; o?: number; fill?: string }) {
  const { u } = useArt();
  const d = `M${x - 12 * s} ${y} a${4 * s} ${4 * s} 0 0 1 ${5 * s} ${-5 * s} a${6 * s} ${6 * s} 0 0 1 ${10.5 * s} ${-2.6 * s} a${5 * s} ${5 * s} 0 0 1 ${8.5 * s} ${2.8 * s} a${3.8 * s} ${3.8 * s} 0 0 1 ${0} ${4.8 * s} Z`;
  return <path d={d} fill={fill ?? u('cloud')} opacity={o} />;
}

/** 台阶（底在 y，自下而上逐级收窄）。 */
export function Steps({ cx, y, w, n = 3, step = 1.4, inset = 2, fill = STONE.base }: { cx: number; y: number; w: number; n?: number; step?: number; inset?: number; fill?: string }) {
  const out: ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const ww = w - i * inset * 2;
    out.push(<rect key={i} x={cx - ww / 2} y={y - (i + 1) * step} width={ww} height={step} fill={fill} {...thin} />);
    out.push(<line key={`h${i}`} x1={cx - ww / 2 + 0.3} y1={y - (i + 1) * step + 0.3} x2={cx + ww / 2 - 0.3} y2={y - (i + 1) * step + 0.3} stroke={MOONRIM} strokeWidth={0.3} opacity={0.6} />);
  }
  return <g>{out}</g>;
}

/** 城垛（底在 y）。 */
export function Crenel({ x, y, w, n, h = 2.4, fill, d = 0 }: { x: number; y: number; w: number; n: number; h?: number; fill?: string; d?: number }) {
  const { u } = useArt();
  const mw = w / (n * 2 - 1);
  const out: ReactNode[] = [];
  for (let i = 0; i < n; i++) out.push(<rect key={i} x={x + i * mw * 2} y={y - h} width={mw} height={h} fill={fill ?? u('wall')} {...thin} />);
  if (d > 0) out.push(<path key="s" d={`M${x + w} ${y - h} l${d} ${-d * DY} v${h} l${-d} ${d * DY} Z`} fill="#000" opacity={0.25} />);
  return <g>{out}</g>;
}

/** 金币（正视）。 */
export function Coin({ x, y, r = 2.4, gold }: { x: number; y: number; r?: number; gold?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={gold ?? BRASS.base} stroke={BRASS.dark} strokeWidth={0.4} />
      <circle cx={x} cy={y} r={r * 0.68} fill="none" stroke={BRASS.light} strokeWidth={0.35} />
      <rect x={x - r * 0.22} y={y - r * 0.22} width={r * 0.44} height={r * 0.44} fill={BRASS.dark} />
    </g>
  );
}

/** 鸟（M 形剪影）。 */
export function Bird({ x, y, s = 1, color = '#e8ecff' }: { x: number; y: number; s?: number; color?: string }) {
  return <path d={`M${x - 2 * s} ${y} Q${x - 1 * s} ${y - 1.2 * s} ${x} ${y} Q${x + 1 * s} ${y - 1.2 * s} ${x + 2 * s} ${y}`} fill="none" stroke={color} strokeWidth={0.45} strokeLinecap="round" />;
}

/** 船锚（中心在 x,y；stroke 可传渐变）。 */
export function Anchor({ x, y, s = 1, stroke }: { x: number; y: number; s?: number; stroke: string }) {
  const p = (dx: number, dy: number) => `${x + dx * s} ${y + dy * s}`;
  const d = `M${p(0, -6.4)} V${y + 6.8 * s} M${p(-4, -3.2)} H${x + 4 * s} M${p(-7, 2)} Q${p(-6, 7.2)} ${p(0, 7.2)} Q${p(6, 7.2)} ${p(7, 2)}`;
  return (
    <g>
      <path d={d} fill="none" stroke={INKL} strokeWidth={2.6 * s} strokeLinecap="round" />
      <path d={d} fill="none" stroke={stroke} strokeWidth={1.7 * s} strokeLinecap="round" />
      <circle cx={x} cy={y - 8 * s} r={1.6 * s} fill="none" stroke={INKL} strokeWidth={1.8 * s} />
      <circle cx={x} cy={y - 8 * s} r={1.6 * s} fill="none" stroke={stroke} strokeWidth={1 * s} />
      <path d={`M${p(-8.4, 0.4)} L${p(-7, 3.6)} L${p(-5.4, 1.2)} Z M${p(8.4, 0.4)} L${p(7, 3.6)} L${p(5.4, 1.2)} Z`} fill={stroke} stroke={INKL} strokeWidth={0.4} />
    </g>
  );
}
