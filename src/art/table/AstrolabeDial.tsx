// 黄铜星盘（钟序盘）底盘：刻度环、星座纹、8 个钟点槽位、可转动指针。不含交互内容。
import { useRef, type CSSProperties } from 'react';
import { BRASS, EASE, INK, NUM_FONT, useSvgId } from '../palette';

export interface AstrolabeDialProps {
  /** 边长（px），默认 360。 */
  size?: number;
  /** 指针角度（度），0 指向正上方（钟序 1 槽位），顺时针为正。变化时平滑转动（走最短路径）。 */
  pointerAngle?: number;
  /** 是否绘制指针，默认 true。 */
  showPointer?: boolean;
  /** 槽位数，默认 8。 */
  slots?: number;
  /** 高亮的槽位下标（0 起），可选。 */
  activeSlot?: number;
  /** 是否在槽位外侧刻钟序数字，默认 true。 */
  numerals?: boolean;
  className?: string;
  style?: CSSProperties;
}

/** 槽位中心距盘心的半径，占盘边长的比例。 */
export const ASTROLABE_SLOT_RADIUS = 0.34;
/** 槽位凹坑直径占盘边长的比例（角色徽章宜取这个尺寸或略小）。 */
export const ASTROLABE_SLOT_DIAMETER = 0.16;

export interface AstrolabeSlot {
  /** 相对盘心的 x（向右为正）。 */
  x: number;
  /** 相对盘心的 y（向下为正）。 */
  y: number;
  /** 角度（度），0 为正上方，顺时针。也可直接作为 pointerAngle。 */
  angle: number;
}

/**
 * 各槽位相对盘心的坐标。槽位 0 在正上方，按顺时针排列。
 * radius 缺省为 1（单位圆）；传 size * ASTROLABE_SLOT_RADIUS 得到像素坐标。
 */
export function ASTROLABE_SLOT_POSITIONS(n = 8, radius = 1): AstrolabeSlot[] {
  return Array.from({ length: n }, (_, i) => {
    const angle = (360 / n) * i;
    const a = (angle * Math.PI) / 180;
    return { x: Math.sin(a) * radius, y: -Math.cos(a) * radius, angle };
  });
}

const DIAL_CSS = `
.dp-astro-ptr{transition:transform 800ms ${EASE}}
.dp-astro-glow{animation:dp-astro-pulse 2.4s ease-in-out infinite alternate}
@keyframes dp-astro-pulse{from{opacity:.45}to{opacity:1}}
@media (prefers-reduced-motion: reduce){.dp-astro-ptr{transition:none!important}.dp-astro-glow{animation:none!important}}
`;

// 原创星座纹：每组落在两槽位之间的扇区，坐标为（相对扇区中线的角度偏移°, 半径）。
const CONSTELLATIONS: [number, number][][] = [
  [[-3, 60], [2, 66], [-1, 73], [3, 80]],
  [[2, 59], [-3, 65], [1, 70], [-2, 77], [3, 82]],
  [[-2, 61], [3, 68], [-3, 74], [1, 81]],
  [[3, 60], [-1, 66], [3, 72], [-3, 79]],
  [[-3, 62], [1, 67], [-2, 73], [2, 78], [-1, 83]],
  [[1, 59], [-3, 64], [2, 71], [-1, 79]],
  [[-2, 60], [3, 65], [0, 72], [-3, 80]],
  [[2, 61], [-2, 68], [3, 75], [0, 82]],
];

function polar(deg: number, r: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [100 + Math.sin(a) * r, 100 - Math.cos(a) * r];
}

export function AstrolabeDial({ size = 360, pointerAngle = 0, showPointer = true, slots = 8, activeSlot, numerals = true, className, style }: AstrolabeDialProps) {
  const id = useSvgId('astro');
  // 最短路径转动：把目标角换算到离上次显示角最近的等价角。
  const last = useRef<number | null>(null);
  const prev = last.current ?? pointerAngle;
  const delta = ((((pointerAngle - prev) % 360) + 540) % 360) - 180;
  const shown = prev + delta;
  last.current = shown;

  const slotR = ASTROLABE_SLOT_RADIUS * 200;
  const pitR = (ASTROLABE_SLOT_DIAMETER * 200) / 2;
  const pos = ASTROLABE_SLOT_POSITIONS(slots, slotR);
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className={className} style={style} role="img" aria-label="钟序星盘">
      <style>{DIAL_CSS}</style>
      <defs>
        <linearGradient id={`${id}-b`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={BRASS.hi} />
          <stop offset="0.25" stopColor={BRASS.light} />
          <stop offset="0.5" stopColor={BRASS.base} />
          <stop offset="0.75" stopColor={BRASS.mid} />
          <stop offset="1" stopColor={BRASS.dark} />
        </linearGradient>
        <linearGradient id={`${id}-bi`} x1="0.8" y1="1" x2="0.2" y2="0">
          <stop offset="0" stopColor={BRASS.light} />
          <stop offset="0.5" stopColor={BRASS.base} />
          <stop offset="1" stopColor={BRASS.dark} />
        </linearGradient>
        <radialGradient id={`${id}-plate`} cx="42%" cy="36%" r="70%">
          <stop offset="0" stopColor="#d9ad5e" />
          <stop offset="0.55" stopColor="#a97c34" />
          <stop offset="1" stopColor="#6a4718" />
        </radialGradient>
        <radialGradient id={`${id}-tymp`} cx="45%" cy="40%" r="65%">
          <stop offset="0" stopColor="#24356e" />
          <stop offset="1" stopColor="#0a0f2a" />
        </radialGradient>
        <radialGradient id={`${id}-pit`} cx="50%" cy="40%" r="60%">
          <stop offset="0" stopColor="#141a38" />
          <stop offset="0.8" stopColor="#0a0d1e" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0.55" stopColor="#ffe08a" stopOpacity={0} />
          <stop offset="0.75" stopColor="#ffe08a" stopOpacity={0.8} />
          <stop offset="1" stopColor="#ffe08a" stopOpacity={0} />
        </radialGradient>
        <filter id={`${id}-brush`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02 1.2" numOctaves={2} seed={9} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 0.95  0 0 0 0 0.8  0 0 0 -2 1.1" result="b" />
          <feComposite in="b" in2="SourceAlpha" operator="in" />
        </filter>
        <filter id={`${id}-shadow`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx={0} dy={3} stdDeviation={3} floodColor="#000" floodOpacity={0.6} />
        </filter>
      </defs>
      {/* 底盘与外缘 */}
      <circle cx={100} cy={100} r={99} fill={`url(#${id}-b)`} filter={`url(#${id}-shadow)`} />
      <circle cx={100} cy={100} r={96.6} fill={`url(#${id}-plate)`} />
      <circle cx={100} cy={100} r={96.6} fill="#fff" filter={`url(#${id}-brush)`} opacity={0.12} />
      <circle cx={100} cy={100} r={96.6} fill="none" stroke={BRASS.deep} strokeWidth={0.8} />
      <circle cx={100} cy={100} r={98.4} fill="none" stroke={BRASS.hi} strokeWidth={0.5} opacity={0.6} />
      {/* 度数刻度环（槽位数字处留白） */}
      <circle cx={100} cy={100} r={95.4} fill="none" stroke={BRASS.deep} strokeWidth={0.5} />
      <circle cx={100} cy={100} r={87.6} fill="none" stroke={BRASS.deep} strokeWidth={0.5} />
      {Array.from({ length: 120 }, (_, i) => {
        const deg = i * 3;
        const gap = 360 / slots;
        const off = Math.abs(((deg + gap / 2) % gap) - gap / 2);
        if (numerals && off < 5.5) return null;
        return <line key={i} x1={100} y1={4.6} x2={100} y2={i % 15 === 0 ? 11.4 : i % 5 === 0 ? 9.6 : 7.8} stroke={BRASS.deep} strokeWidth={i % 5 === 0 ? 0.7 : 0.4} transform={`rotate(${deg} 100 100)`} />;
      })}
      {/* 槽位环带 */}
      <circle cx={100} cy={100} r={slotR + pitR + 2} fill="none" stroke={BRASS.dark} strokeWidth={0.6} />
      <circle cx={100} cy={100} r={slotR - pitR - 2} fill="none" stroke={BRASS.dark} strokeWidth={0.6} />
      {/* 星座纹 */}
      <g opacity={0.75}>
        {pos.map((p, ci) => {
          const c = CONSTELLATIONS[ci % CONSTELLATIONS.length];
          const mid = p.angle + 180 / slots;
          const pts = c.map(([a, r]) => polar(mid + a, r));
          return (
            <g key={ci}>
              <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={BRASS.deep} strokeWidth={0.5} />
              {pts.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={i === 0 ? 1.2 : 0.75} fill={BRASS.deep} />
              ))}
            </g>
          );
        })}
      </g>
      {/* 钟点槽位 */}
      {pos.map((p, i) => {
        const x = 100 + p.x;
        const y = 100 + p.y;
        const on = activeSlot === i;
        const [nx, ny] = polar(p.angle, 91.5);
        return (
          <g key={i}>
            {on && <circle className="dp-astro-glow" cx={x} cy={y} r={pitR + 6} fill={`url(#${id}-glow)`} />}
            <circle cx={x} cy={y} r={pitR + 1.8} fill={`url(#${id}-bi)`} />
            <circle cx={x} cy={y} r={pitR} fill={`url(#${id}-pit)`} />
            <circle cx={x} cy={y + 0.8} r={pitR - 0.6} fill="none" stroke="#000" strokeWidth={1.2} opacity={0.5} />
            <circle cx={x} cy={y} r={pitR + 1.8} fill="none" stroke={on ? '#ffe9a8' : BRASS.deep} strokeWidth={on ? 1 : 0.5} />
            {numerals && (
              <g>
                <circle cx={nx} cy={ny} r={4.4} fill={on ? '#ffe9a8' : `url(#${id}-bi)`} stroke={BRASS.deep} strokeWidth={0.5} />
                <text x={nx} y={ny + 2.2} textAnchor="middle" fontSize={6.2} fontWeight={700} fontFamily={NUM_FONT} fill={on ? '#6a1420' : BRASS.deep}>
                  {i + 1}
                </text>
              </g>
            )}
          </g>
        );
      })}
      {/* 中心鼓膜盘（tympan）与网环（rete） */}
      <circle cx={100} cy={100} r={slotR - pitR - 4} fill={`url(#${id}-tymp)`} />
      <g fill="none" stroke={BRASS.base} strokeWidth={0.45} opacity={0.6}>
        {[0.25, 0.45, 0.65, 0.85].map((t) => (
          <ellipse key={t} cx={100} cy={100 - (1 - t) * 8} rx={(slotR - pitR - 4) * t} ry={(slotR - pitR - 4) * t * 0.8} />
        ))}
        <line x1={100} y1={100 - (slotR - pitR - 4)} x2={100} y2={100 + (slotR - pitR - 4)} />
        <line x1={100 - (slotR - pitR - 4)} y1={100} x2={100 + (slotR - pitR - 4)} y2={100} />
      </g>
      <g fill={INK.mid}>
        {[[-10, -22], [14, -18], [20, 8], [-18, 12], [4, 22], [-24, -4]].map(([dx, dy], i) => (
          <circle key={i} cx={100 + dx} cy={100 + dy} r={0.9} fill="#e6ecff" opacity={0.8} />
        ))}
      </g>
      <circle cx={100} cy={100} r={slotR - pitR - 4} fill="none" stroke={`url(#${id}-b)`} strokeWidth={2.4} />
      {/* 网环镂空：星火焰形指针（静） */}
      <g fill="none" stroke={`url(#${id}-b)`} strokeWidth={1.4} strokeLinecap="round">
        <circle cx={100} cy={93} r={18} strokeWidth={1.2} />
        {[0, 72, 144, 216, 288].map((a) => {
          const [x1, y1] = polar(a + 20, 12);
          const [x2, y2] = polar(a + 20, 30);
          return <path key={a} d={`M${x1} ${y1} Q${(x1 + x2) / 2 + 3} ${(y1 + y2) / 2 - 2} ${x2} ${y2}`} strokeWidth={0.9} />;
        })}
      </g>
      {/* 指针 */}
      {showPointer && (
        <g className="dp-astro-ptr" style={{ transform: `rotate(${shown}deg)`, transformOrigin: '100px 100px' }}>
          <g filter={`url(#${id}-shadow)`}>
            <path d={`M100 ${100 - slotR + pitR + 3} L104.2 ${100 - slotR + pitR + 13} L101.4 ${100 - slotR + pitR + 12} L102 112 L98 112 L98.6 ${100 - slotR + pitR + 12} L95.8 ${100 - slotR + pitR + 13} Z`} fill={`url(#${id}-b)`} stroke={BRASS.deep} strokeWidth={0.5} strokeLinejoin="round" />
            <circle cx={100} cy={118} r={5} fill="none" stroke={`url(#${id}-b)`} strokeWidth={2} />
            <path d="M100 112 L100 113" stroke={BRASS.deep} />
            <path d={`M100 ${100 - slotR + pitR + 4} L100 110`} stroke={BRASS.hi} strokeWidth={0.6} opacity={0.8} />
          </g>
        </g>
      )}
      {/* 中心轴帽 */}
      <circle cx={100} cy={100} r={7} fill={`url(#${id}-b)`} stroke={BRASS.deep} strokeWidth={0.6} />
      <circle cx={100} cy={100} r={3.6} fill="#8a1d2a" stroke={BRASS.hi} strokeWidth={0.5} />
      <circle cx={99} cy={99} r={1.1} fill="#fff" opacity={0.8} />
      {/* 盘面高光 */}
      <path d="M22 70 A82 82 0 0 1 80 18" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" opacity={0.18} />
    </svg>
  );
}
