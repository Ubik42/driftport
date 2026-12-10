// 全屏云海背景：夜空、星、远处浮岛与灯火、缓慢漂移的云层。
import type { CSSProperties } from 'react';
import { GOLD, INK, MIST, seededRandom, useSvgId } from './palette';

export interface TableBackgroundProps {
  /** 云层漂移动画，默认开启；系统设置 prefers-reduced-motion 时自动关闭。 */
  animated?: boolean;
  className?: string;
  style?: CSSProperties;
}

const CSS = `
.dp-tbg{position:absolute;inset:0;overflow:hidden;pointer-events:none;background:${INK.night}}
.dp-tbg>svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.dp-tbg .dp-cloud-layer{position:absolute;left:0;width:200%;display:block}
.dp-tbg.dp-anim .dp-cloud-layer{animation:dp-drift linear infinite}
.dp-tbg.dp-anim .dp-l1{animation-duration:240s}
.dp-tbg.dp-anim .dp-l2{animation-duration:160s}
.dp-tbg.dp-anim .dp-l3{animation-duration:100s}
.dp-tbg.dp-anim .dp-twinkle{animation:dp-twinkle 5s ease-in-out infinite alternate}
@keyframes dp-drift{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes dp-twinkle{from{opacity:.35}to{opacity:1}}
@media (prefers-reduced-motion: reduce){.dp-tbg .dp-cloud-layer,.dp-tbg .dp-twinkle{animation:none!important}}
`;

/** 一条可横向平铺的云带（宽 2000，左右两半相同，便于无缝平移 -50%）。 */
function CloudBand({ seed, y, h, color, opacity, puffs, layer }: { seed: number; y: number; h: number; color: string; opacity: number; puffs: number; layer: number }) {
  const rnd = seededRandom(seed);
  const half: { x: number; r: number; dy: number }[] = [];
  for (let i = 0; i < puffs; i++) half.push({ x: (i / puffs) * 1000 + rnd() * 40, r: h * (0.22 + rnd() * 0.32), dy: rnd() * h * 0.3 });
  const all = [...half, ...half.map((p) => ({ ...p, x: p.x + 1000 }))];
  return (
    <svg viewBox={`0 0 2000 ${h * 2}`} preserveAspectRatio="none" className={`dp-cloud-layer dp-l${layer}`} style={{ top: `${y}%`, height: `${100 - y}%` }} aria-hidden>
      <g fill={color} opacity={opacity}>
        <rect x={0} y={h} width={2000} height={h} />
        {all.map((p, i) => (
          <ellipse key={i} cx={p.x} cy={h + p.dy} rx={p.r * 2.4} ry={p.r} />
        ))}
      </g>
    </svg>
  );
}

export function TableBackground({ animated = true, className, style }: TableBackgroundProps) {
  const id = useSvgId('tbg');
  const rnd = seededRandom(20261210);
  const stars = Array.from({ length: 90 }, () => ({ x: rnd() * 1600, y: rnd() * 480, r: 0.6 + rnd() * 1.4, tw: rnd() > 0.7 }));
  const isles = [
    { x: 220, y: 430, s: 1.6 },
    { x: 560, y: 380, s: 0.8 },
    { x: 1080, y: 410, s: 2.2 },
    { x: 1420, y: 360, s: 1.1 },
  ];
  return (
    <div className={`dp-tbg${animated ? ' dp-anim' : ''}${className ? ` ${className}` : ''}`} style={style} aria-hidden>
      <style>{CSS}</style>
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#060a1c" />
            <stop offset="0.45" stopColor={INK.indigo} />
            <stop offset="0.75" stopColor="#3a3a78" />
            <stop offset="1" stopColor="#5a4a7a" />
          </linearGradient>
          <radialGradient id={`${id}-moon`} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#fff6d8" stopOpacity={0.5} />
            <stop offset="1" stopColor="#fff6d8" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect width={1600} height={900} fill={`url(#${id}-sky)`} />
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={GOLD.light} opacity={0.4 + (i % 5) * 0.12} className={s.tw ? 'dp-twinkle' : undefined} style={s.tw ? { animationDelay: `${(i % 7) * 0.7}s` } : undefined} />
        ))}
        {/* 月 */}
        <circle cx={1260} cy={150} r={140} fill={`url(#${id}-moon)`} />
        <circle cx={1260} cy={150} r={46} fill="#f6ecd0" />
        <circle cx={1236} cy={134} r={42} fill="#0e1534" />
        {/* 远处浮岛与灯火 */}
        {isles.map((p, i) => (
          <g key={i} transform={`translate(${p.x} ${p.y}) scale(${p.s})`} opacity={0.75}>
            <path d="M-60 0 Q0 -10 60 0 L40 18 L14 44 L-6 30 L-34 20 Z" fill="#2a2c5e" />
            <path d="M-30 0 L-30 -26 L-18 -26 L-18 0 Z M-12 0 L-12 -40 L-6 -50 L0 -40 L0 0 Z M8 0 L8 -20 L24 -20 L24 0 Z" fill="#2a2c5e" />
            <circle cx={-24} cy={-16} r={1.6} fill={GOLD.light} />
            <circle cx={-6} cy={-30} r={1.6} fill={GOLD.light} />
            <circle cx={16} cy={-10} r={1.6} fill={GOLD.light} />
          </g>
        ))}
        {/* 远处飞艇 */}
        <g transform="translate(760 250)" opacity={0.6}>
          <ellipse rx={38} ry={11} fill="#33356a" />
          <rect x={-10} y={11} width={20} height={6} rx={2} fill="#33356a" />
          <circle cx={-4} cy={14} r={1.2} fill={GOLD.light} />
          <circle cx={4} cy={14} r={1.2} fill={GOLD.light} />
        </g>
      </svg>
      <CloudBand layer={1} seed={1} y={52} h={80} color="#4a4a86" opacity={0.7} puffs={18} />
      <CloudBand layer={2} seed={2} y={64} h={90} color="#6a6aa4" opacity={0.6} puffs={15} />
      <CloudBand layer={3} seed={3} y={76} h={100} color={MIST.dark} opacity={0.55} puffs={12} />
    </div>
  );
}
