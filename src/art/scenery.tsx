// 建筑与奇观共用的场景元件：夜空底、浮岛、云团。
import type { ReactNode } from 'react';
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
