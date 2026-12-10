// 建筑与奇观共用的场景元件：夜空底、浮岛、云团。
import { createContext, useContext, type ReactNode } from 'react';
import type { Suit } from '../engine/types';
import { GOLD, INK, MIST, seededRandom } from './palette';

export const ROCK = { light: '#8a82a8', mid: '#5f5880', dark: '#3a3456', line: '#2a2540' } as const;
export const GRASS = { base: '#4f9a7a', light: '#7cc79f', dark: '#2f6a55' } as const;

/** 圆团组成的平底云。 */
export function CloudPuff({ x, y, s = 1, fill = MIST.light, opacity = 1, stroke }: { x: number; y: number; s?: number; fill?: string; opacity?: number; stroke?: string }) {
  const d = `M${x - 14 * s} ${y} a${5 * s} ${5 * s} 0 0 1 ${6 * s} ${-6 * s} a${7 * s} ${7 * s} 0 0 1 ${12 * s} ${-3 * s} a${6 * s} ${6 * s} 0 0 1 ${10 * s} ${3 * s} a${4.5 * s} ${4.5 * s} 0 0 1 ${0 * s} ${6 * s} Z`;
  return <path d={d} fill={fill} opacity={opacity} stroke={stroke} strokeWidth={stroke ? 0.6 : undefined} />;
}

/** 夜空底：渐变、星点、远云。 */
export function SkyBackdrop({ id, top = INK.deep, bottom, seed, stars = 14, glow }: { id: string; top?: string; bottom: string; seed: number; stars?: number; glow?: string }) {
  const rnd = seededRandom(seed ^ 0x9e3779b9);
  const pts: { x: number; y: number; r: number; o: number }[] = [];
  for (let i = 0; i < stars; i++) pts.push({ x: rnd() * 100, y: rnd() * 55, r: 0.4 + rnd() * 0.8, o: 0.4 + rnd() * 0.6 });
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        {glow && (
          <radialGradient id={`${id}-glow`} cx="50%" cy="55%" r="50%">
            <stop offset="0" stopColor={glow} stopOpacity={0.45} />
            <stop offset="1" stopColor={glow} stopOpacity={0} />
          </radialGradient>
        )}
      </defs>
      <rect x={0} y={0} width={100} height={100} fill={`url(#${id}-sky)`} />
      {glow && <rect x={0} y={0} width={100} height={100} fill={`url(#${id}-glow)`} />}
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={GOLD.light} opacity={p.o} />
      ))}
    </g>
  );
}

/** 底部云海带。 */
export function CloudSea({ y = 88, color = MIST.base, opacity = 0.35 }: { y?: number; color?: string; opacity?: number }) {
  return (
    <g opacity={opacity}>
      <path
        d={`M-2 ${y} q6 -5 12 0 q7 -6 14 0 q6 -4 12 0 q8 -6 16 0 q6 -5 12 0 q7 -5 14 0 q6 -4 12 0 q5 -3 10 0 L102 102 L-2 102 Z`}
        fill={color}
      />
    </g>
  );
}

export interface IslandProps {
  cx?: number;
  top: number;
  halfWidth: number;
  depth?: number;
  seed: number;
  crystal?: string;
  grass?: { base: string; light: string; dark: string };
  children?: ReactNode;
}

/** 浮岛底座：草顶、岩石倒锥、层理线、底部晶体与垂根。 */
export function FloatingIsland({ cx = 50, top, halfWidth: w, depth = 24, seed, crystal, grass = GRASS }: IslandProps) {
  const rnd = seededRandom(seed);
  const j = (n: number) => (rnd() - 0.5) * n;
  const pts: [number, number][] = [
    [cx + w, top + 1],
    [cx + w * 0.82 + j(2), top + depth * 0.25 + j(2)],
    [cx + w * 0.55 + j(3), top + depth * 0.45 + j(3)],
    [cx + w * 0.3 + j(2), top + depth * 0.7 + j(2)],
    [cx + w * 0.08, top + depth],
    [cx - w * 0.15 + j(2), top + depth * 0.75 + j(2)],
    [cx - w * 0.45 + j(3), top + depth * 0.52 + j(3)],
    [cx - w * 0.72 + j(2), top + depth * 0.3 + j(2)],
    [cx - w, top + 1],
  ];
  const rock = `M${cx - w} ${top} Q${cx} ${top - 3} ${cx + w} ${top} ` + pts.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + ' Z';
  // 背光面
  const shade = `M${cx + w * 0.1} ${top + 2} L${cx + w} ${top + 1} ` + pts.slice(1, 5).map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + ' Z';
  const grassPath = `M${cx - w - 1} ${top + 0.5} Q${cx} ${top - 3.5} ${cx + w + 1} ${top + 0.5} L${cx + w - 1} ${top + 3} ` +
    `Q${cx + w * 0.7} ${top + 5} ${cx + w * 0.55} ${top + 3} Q${cx + w * 0.3} ${top + 6} ${cx + w * 0.1} ${top + 3.4} ` +
    `Q${cx - w * 0.2} ${top + 5.5} ${cx - w * 0.4} ${top + 3.2} Q${cx - w * 0.7} ${top + 5} ${cx - w + 1} ${top + 3} Z`;
  const roots = [0.6, -0.35, 0.2].map((f, i) => {
    const x = cx + w * f;
    const y0 = top + depth * (0.45 + 0.1 * i);
    const len = 5 + rnd() * 7;
    return <path key={i} d={`M${x} ${y0} q${j(4)} ${len / 2} ${j(3)} ${len}`} fill="none" stroke={grass.dark} strokeWidth={0.7} strokeLinecap="round" opacity={0.85} />;
  });
  return (
    <g>
      {roots}
      <path d={rock} fill={ROCK.mid} stroke={GOLD.dark} strokeWidth={0.8} strokeLinejoin="round" />
      <path d={shade} fill={ROCK.dark} opacity={0.75} />
      <g stroke={ROCK.light} strokeWidth={0.6} opacity={0.6} fill="none" strokeLinecap="round">
        <path d={`M${cx - w * 0.7} ${top + depth * 0.22} l${w * 0.35} ${1.5}`} />
        <path d={`M${cx - w * 0.35} ${top + depth * 0.42} l${w * 0.3} ${1}`} />
        <path d={`M${cx + w * 0.15} ${top + depth * 0.3} l${w * 0.3} ${-1}`} />
      </g>
      {crystal && (
        <g>
          <path d={`M${cx + w * 0.08} ${top + depth - 2} l2.6 4 l-2.6 5 l-2.6 -5 Z`} fill={crystal} stroke={GOLD.light} strokeWidth={0.5} />
          <circle cx={cx + w * 0.08} cy={top + depth + 3} r={5} fill={crystal} opacity={0.2} />
        </g>
      )}
      <path d={grassPath} fill={grass.base} stroke={GOLD.dark} strokeWidth={0.6} strokeLinejoin="round" />
      <path d={`M${cx - w + 2} ${top} Q${cx - w * 0.3} ${top - 2.4} ${cx + w * 0.2} ${top - 2.2}`} fill="none" stroke={grass.light} strokeWidth={0.8} opacity={0.8} strokeLinecap="round" />
    </g>
  );
}

/** 小号远处浮岛剪影。 */
export function DistantIsle({ x, y, s = 1, fill = INK.haze, opacity = 0.6 }: { x: number; y: number; s?: number; fill?: string; opacity?: number }) {
  return (
    <path
      d={`M${x - 8 * s} ${y} Q${x} ${y - 1.5 * s} ${x + 8 * s} ${y} L${x + 4 * s} ${y + 3 * s} L${x + 1 * s} ${y + 6 * s} L${x - 3 * s} ${y + 3.5 * s} Z`}
      fill={fill}
      opacity={opacity}
    />
  );
}

// ======================================================================
// 专属插画用的新版场景：5:4 画幅（viewBox 100×80）、统一左上月光、共享渐变。
// 不挂任何实例级 filter：柔光用径向渐变，纸纹用同一个 data URI 图像（浏览器只解码一次）。
// ======================================================================

export const ART_W = 100;
export const ART_H = 80;

/** 每个颜色的建筑配色：墙、侧墙（背光）、屋顶、屋顶背光面、屋顶高光、夜空底色。 */
export interface ArtTone {
  wall: string;
  wallHi: string;
  side: string;
  roof: string;
  roofHi: string;
  roofSide: string;
  sky: string;
  skyMid: string;
}

export const ART_TONES: Record<Suit, ArtTone> = {
  trade: { wall: '#efdcae', wallHi: '#fbf0d2', side: '#b9945f', roof: '#e8a52a', roofHi: '#fcd77c', roofSide: '#9a6512', sky: '#55391a', skyMid: '#1f1a32' },
  shrine: { wall: '#dcebe2', wallHi: '#f3fbf5', side: '#93b8ab', roof: '#25ad94', roofHi: '#8fe6cf', roofSide: '#106656', sky: '#0d4049', skyMid: '#0f1e36' },
  academy: { wall: '#dde2f6', wallHi: '#f5f7ff', side: '#9199cc', roof: '#566fe2', roofHi: '#aebcff', roofSide: '#2a368f', sky: '#22307c', skyMid: '#121a42' },
  guard: { wall: '#d8c8bb', wallHi: '#f1e6dc', side: '#927a6c', roof: '#cf4338', roofHi: '#f59a86', roofSide: '#7d1d16', sky: '#4c1729', skyMid: '#1a1230' },
  marvel: { wall: '#ece0f7', wallHi: '#fbf6ff', side: '#ad95cb', roof: '#9d56d6', roofHi: '#dcb6f8', roofSide: '#56257f', sky: '#47206e', skyMid: '#1a0f3a' },
};

export interface ArtCtxValue {
  id: string;
  suit: Suit;
  tone: ArtTone;
}

const ArtCtx = createContext<ArtCtxValue>({ id: 'art', suit: 'trade', tone: ART_TONES.trade });

/** 读取当前插画的 id 前缀与配色。u('glow') → url(#<id>-glow)。 */
export function useArt(): ArtCtxValue & { u: (k: string) => string } {
  const v = useContext(ArtCtx);
  return { ...v, u: (k: string) => `url(#${v.id}-${k})` };
}

/** 纸纹：一张 feTurbulence 生成的噪点图，作为 data URI 被所有实例共享缓存。 */
const GRAIN_URI =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="160" viewBox="0 0 200 160">' +
      '<filter id="n" x="0" y="0"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" stitchTiles="stitch"/>' +
      '<feColorMatrix values="0 0 0 0 1  0 0 0 0 0.94  0 0 0 0 0.82  2.2 0 0 0 -1.05"/></filter>' +
      '<filter id="m" x="0" y="0"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.06" numOctaves="3" seed="3"/>' +
      '<feColorMatrix values="0 0 0 0 0.02  0 0 0 0 0.02  0 0 0 0 0.08  0 0 1.6 0 -0.75"/></filter>' +
      '<rect width="200" height="160" filter="url(#m)"/><rect width="200" height="160" filter="url(#n)"/></svg>',
  );

function SceneDefs({ id, tone, marvel }: { id: string; tone: ArtTone; marvel: boolean }) {
  return (
    <defs>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={marvel ? '#0b0620' : '#070b1c'} />
        <stop offset="0.5" stopColor={tone.skyMid} />
        <stop offset="1" stopColor={tone.sky} />
      </linearGradient>
      <radialGradient id={`${id}-moon`} cx="0.06" cy="0.04" r="0.75">
        <stop offset="0" stopColor="#dfe6ff" stopOpacity={0.42} />
        <stop offset="0.35" stopColor="#9fb0e8" stopOpacity={0.12} />
        <stop offset="1" stopColor="#9fb0e8" stopOpacity={0} />
      </radialGradient>
      <radialGradient id={`${id}-aura`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor={tone.roof} stopOpacity={marvel ? 0.6 : 0.42} />
        <stop offset="0.55" stopColor={tone.roof} stopOpacity={0.14} />
        <stop offset="1" stopColor={tone.roof} stopOpacity={0} />
      </radialGradient>
      <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#fff1c0" stopOpacity={0.95} />
        <stop offset="0.3" stopColor="#ffc860" stopOpacity={0.45} />
        <stop offset="1" stopColor="#ff9a3c" stopOpacity={0} />
      </radialGradient>
      <radialGradient id={`${id}-cool`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffffff" stopOpacity={0.9} />
        <stop offset="0.3" stopColor={tone.roofHi} stopOpacity={0.5} />
        <stop offset="1" stopColor={tone.roof} stopOpacity={0} />
      </radialGradient>
      <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={tone.wallHi} />
        <stop offset="0.6" stopColor={tone.wall} />
      </linearGradient>
      <linearGradient id={`${id}-roof`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={tone.roofHi} />
        <stop offset="0.45" stopColor={tone.roof} />
        <stop offset="1" stopColor={tone.roofSide} />
      </linearGradient>
      <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff4c6" />
        <stop offset="0.3" stopColor="#ecc463" />
        <stop offset="0.62" stopColor="#a47a2c" />
        <stop offset="0.85" stopColor="#e9c46c" />
        <stop offset="1" stopColor="#fff0b8" />
      </linearGradient>
      <linearGradient id={`${id}-rock`} x1="0" y1="0" x2="1" y2="0.4">
        <stop offset="0" stopColor="#9a90bb" />
        <stop offset="0.45" stopColor="#5c5580" />
        <stop offset="1" stopColor="#272240" />
      </linearGradient>
      <linearGradient id={`${id}-iron`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#b9bfce" />
        <stop offset="0.5" stopColor="#6a7080" />
        <stop offset="1" stopColor="#353846" />
      </linearGradient>
      <linearGradient id={`${id}-cloud`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#eef2fc" />
        <stop offset="1" stopColor="#8f9bc0" />
      </linearGradient>
      <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff3c4" stopOpacity={0.75} />
        <stop offset="1" stopColor="#fff3c4" stopOpacity={0} />
      </linearGradient>
      <radialGradient id={`${id}-vig`} cx="0.5" cy="0.45" r="0.72">
        <stop offset="0.62" stopColor="#03040c" stopOpacity={0} />
        <stop offset="1" stopColor="#03040c" stopOpacity={0.55} />
      </radialGradient>
    </defs>
  );
}

function Sky({ seed, marvel }: { seed: number; marvel: boolean }) {
  const { u, tone } = useArt();
  const rnd = seededRandom(seed ^ 0x5bd1e995);
  const stars: ReactNode[] = [];
  const n = marvel ? 34 : 16;
  for (let i = 0; i < n; i++) {
    const x = rnd() * 100;
    const y = rnd() * 46;
    const r = 0.25 + rnd() * (marvel ? 0.6 : 0.45);
    const o = 0.35 + rnd() * 0.6;
    stars.push(<circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r.toFixed(2)} fill={marvel && i % 3 === 0 ? '#f6d9ff' : '#fff6da'} opacity={o.toFixed(2)} />);
  }
  return (
    <g>
      <rect width={100} height={80} fill={u('sky')} />
      {marvel && (
        <g opacity={0.5}>
          <ellipse cx={70} cy={18} rx={40} ry={11} fill={tone.roof} opacity={0.22} transform="rotate(-14 70 18)" />
          <ellipse cx={30} cy={30} rx={34} ry={7} fill="#e070c0" opacity={0.12} transform="rotate(-8 30 30)" />
        </g>
      )}
      <rect width={100} height={80} fill={u('moon')} />
      {stars}
      {/* 左上月 */}
      <circle cx={8} cy={7} r={7} fill="#dfe6ff" opacity={0.1} />
      <path d="M10.6 3.6 A3.6 3.6 0 1 0 11.4 9.6 A2.9 2.9 0 1 1 10.6 3.6 Z" fill="#f4f1ff" opacity={0.92} />
      {/* 远岛与远云 */}
      <path d="M2 50 Q9 48.6 16 50 L12 53 L9 56 L6 53 Z" fill={tone.skyMid} opacity={0.9} />
      <path d="M80 44 Q87 42.8 94 44 L91 46.5 L88 49.5 L85 46.6 Z" fill={tone.skyMid} opacity={0.8} />
      <circle cx={9} cy={49.4} r={0.5} fill="#ffd987" opacity={0.7} />
      <circle cx={88} cy={43.4} r={0.45} fill="#ffd987" opacity={0.6} />
      <path d="M-2 62 q8 -4 16 -1 q9 -5 18 0 q10 -4 20 -0.5 q9 -4.5 18 0 q8 -3.5 16 -0.5 q7 -3 16 0 L102 80 L-2 80 Z" fill="#aab4d8" opacity={0.12} />
      <ellipse cx={50} cy={36} rx={44} ry={32} fill={u('aura')} />
    </g>
  );
}

function Foreground() {
  const { u } = useArt();
  return (
    <g>
      <path d="M-4 76 q6 -4.5 12 -1 q5 -5 12 -1.5 q6 -4 11 -0.5 q7 -5 14 -1 q5 -3.5 10 0 q6 -5 13 -1.5 q6 -4 12 -0.5 q6 -4.5 12 -1 L104 82 L-4 82 Z" fill={u('cloud')} opacity={0.5} />
      <path d="M-4 79.5 q7 -3.5 14 -0.6 q8 -4 15 -0.4 q7 -3 14 0 q8 -4 16 -0.5 q7 -3 14 0 q7 -3.6 15 -0.4 q6 -2.6 14 0 L104 82 L-4 82 Z" fill="#e9eefb" opacity={0.55} />
    </g>
  );
}

export interface ArtFrameProps {
  id: string;
  suit: Suit;
  seed: number;
  size: number | string;
  bare: boolean;
  className?: string;
  label: string;
  children: ReactNode;
}

/** 专属插画的 SVG 外框：共享渐变、夜空、前景云、纸纹与暗角。 */
export function ArtFrame({ id, suit, seed, size, bare, className, label, children }: ArtFrameProps) {
  const tone = ART_TONES[suit];
  const marvel = suit === 'marvel';
  // 城区缩略（≤72px）时收紧取景，让主体剪影更大。
  const small = typeof size === 'number' && size <= 72;
  return (
    <svg viewBox={small ? '7 5 86 68' : '0 0 100 80'} width={size} height={size} className={className} role="img" aria-label={label} preserveAspectRatio="xMidYMid slice">
      <SceneDefs id={id} tone={tone} marvel={marvel} />
      <ArtCtx.Provider value={{ id, suit, tone }}>
        {!bare && <Sky seed={seed} marvel={marvel} />}
        {children}
        {!bare && <Foreground />}
        {!bare && <image href={GRAIN_URI} x={0} y={0} width={100} height={80} preserveAspectRatio="none" opacity={small ? 0.08 : 0.16} />}
        {!bare && <rect width={100} height={80} fill={`url(#${id}-vig)`} />}
      </ArtCtx.Provider>
    </svg>
  );
}

/** 新版浮岛：草顶椭圆面 + 左亮右暗的倒锥岩体 + 垂根 + 底部发光晶体。建筑底边放在 y=top。 */
export function Isle({ cx = 50, top = 60, w = 30, depth = 15, seed = 1, crystal = true, grassless = false }: { cx?: number; top?: number; w?: number; depth?: number; seed?: number; crystal?: boolean; grassless?: boolean }) {
  const { u, tone } = useArt();
  const rnd = seededRandom(seed);
  const j = (n: number) => (rnd() - 0.5) * n;
  const pts: [number, number][] = [
    [cx + w, top + 1.2],
    [cx + w * 0.86 + j(2), top + depth * 0.28 + j(1.5)],
    [cx + w * 0.62 + j(3), top + depth * 0.5 + j(2)],
    [cx + w * 0.36 + j(2), top + depth * 0.74 + j(2)],
    [cx + w * 0.1, top + depth],
    [cx - w * 0.16 + j(2), top + depth * 0.8 + j(2)],
    [cx - w * 0.44 + j(3), top + depth * 0.58 + j(2)],
    [cx - w * 0.74 + j(2), top + depth * 0.32 + j(1.5)],
    [cx - w, top + 1.2],
  ];
  const f = (p: [number, number]) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const rock = `M${cx - w} ${top} L${cx + w} ${top} ` + pts.map((p) => `L${f(p)}`).join(' ') + ' Z';
  const shade = `M${cx + w * 0.05} ${top + 2} L${cx + w} ${top + 1.2} ` + pts.slice(1, 5).map((p) => `L${f(p)}`).join(' ') + ' Z';
  const lit = `M${cx - w} ${top + 1.2} L${f(pts[7])} L${f(pts[6])} L${cx - w * 0.3} ${top + 2.5} Z`;
  const ry = Math.max(2.2, w * 0.1);
  return (
    <g>
      {[0.55, -0.3, 0.22, -0.62].map((fx, i) => {
        const x = cx + w * fx;
        const y0 = top + depth * (0.4 + 0.09 * i);
        const len = 4 + rnd() * 6;
        return <path key={i} d={`M${x.toFixed(1)} ${y0.toFixed(1)} q${j(3).toFixed(1)} ${(len / 2).toFixed(1)} ${j(2.5).toFixed(1)} ${len.toFixed(1)}`} fill="none" stroke="#2d5a4c" strokeWidth={0.6} strokeLinecap="round" opacity={0.8} />;
      })}
      <path d={rock} fill={u('rock')} stroke="#1d1428" strokeWidth={0.6} strokeLinejoin="round" />
      <path d={shade} fill="#1e1a34" opacity={0.45} />
      <path d={lit} fill="#c6c0e2" opacity={0.25} />
      <g stroke="#b8b0d8" strokeWidth={0.45} opacity={0.5} fill="none" strokeLinecap="round">
        <path d={`M${cx - w * 0.76} ${top + depth * 0.2} l${w * 0.3} ${1.2}`} />
        <path d={`M${cx - w * 0.4} ${top + depth * 0.42} l${w * 0.26} ${0.8}`} />
        <path d={`M${cx + w * 0.2} ${top + depth * 0.3} l${w * 0.28} ${-0.8}`} />
      </g>
      {crystal && (
        <g>
          <circle cx={cx + w * 0.1} cy={top + depth + 3} r={6} fill={u('cool')} opacity={0.7} />
          <path d={`M${cx + w * 0.1} ${top + depth - 2} l2.2 3.5 l-2.2 4.6 l-2.2 -4.6 Z`} fill={tone.roof} stroke="#fff" strokeWidth={0.35} strokeOpacity={0.7} />
          <path d={`M${cx + w * 0.1 - 3.4} ${top + depth - 3.5} l1.2 2 l-1.2 2.6 l-1.2 -2.6 Z`} fill={tone.roofHi} opacity={0.85} />
        </g>
      )}
      {!grassless && (
        <g>
          <path d={`M${cx - w - 0.8} ${top + 0.4} Q${cx - w} ${top - ry} ${cx} ${top - ry} Q${cx + w} ${top - ry} ${cx + w + 0.8} ${top + 0.4} L${cx + w - 0.6} ${top + 2.2} Q${cx + w * 0.7} ${top + 3.6} ${cx + w * 0.5} ${top + 2.4} Q${cx + w * 0.25} ${top + 4.2} ${cx} ${top + 2.6} Q${cx - w * 0.3} ${top + 4} ${cx - w * 0.52} ${top + 2.4} Q${cx - w * 0.75} ${top + 3.6} ${cx - w + 0.6} ${top + 2.2} Z`} fill="#3f8d70" stroke="#1d1428" strokeWidth={0.55} strokeLinejoin="round" />
          <path d={`M${cx - w * 0.92} ${top - ry * 0.35} Q${cx - w * 0.6} ${top - ry * 0.95} ${cx - w * 0.05} ${top - ry * 0.98}`} fill="none" stroke="#8fd6ad" strokeWidth={0.7} strokeLinecap="round" opacity={0.75} />
        </g>
      )}
      {grassless && <ellipse cx={cx} cy={top} rx={w} ry={ry} fill="#7e76a2" stroke="#1d1428" strokeWidth={0.55} />}
    </g>
  );
}
