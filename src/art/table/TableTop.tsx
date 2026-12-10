// 议会桌：俯视略带透视的椭圆桌。深胡桃木桌沿、黄铜包边与铆钉、中心靛蓝绒面与星图镶嵌。
import type { CSSProperties } from 'react';
import { BRASS, GOLD, WOOD, seededRandom, useSvgId } from '../palette';

export interface TableTopProps {
  /** 画布宽（px），默认 960。 */
  width?: number;
  /** 画布高（px），默认 600。椭圆与桌沿厚度按此自适应。 */
  height?: number;
  className?: string;
  style?: CSSProperties;
}

export function TableTop({ width = 960, height = 600, className, style }: TableTopProps) {
  const id = useSvgId('ttop');
  const W = width;
  const H = height;
  const pad = Math.max(4, W * 0.01);
  const depth = H * 0.055;
  const rx = W / 2 - pad;
  const ry = (H - depth - pad * 2 - H * 0.03) / 2;
  const cx = W / 2;
  const cy = pad + ry;
  const k = ry / rx; // 透视压缩
  const rimK = 0.87; // 木沿内缘
  const feltK = 0.83;
  const rnd = seededRandom(424242);
  const grain = Array.from({ length: 22 }, (_, i) => ({ t: rimK + ((1 - rimK) * (i + rnd())) / 22, o: 0.08 + rnd() * 0.18, light: rnd() > 0.6 }));
  const studs = 32;
  // 星图（单位圆坐标，乘 feltR 后再按 k 压缩）
  const constel: { pts: [number, number][]; lines: [number, number][] }[] = [
    { pts: [[-0.55, -0.32], [-0.42, -0.42], [-0.3, -0.36], [-0.22, -0.5], [-0.36, -0.22]], lines: [[0, 1], [1, 2], [2, 3], [2, 4]] },
    { pts: [[0.32, -0.5], [0.44, -0.38], [0.58, -0.42], [0.62, -0.26], [0.5, -0.2]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 1]] },
    { pts: [[0.42, 0.3], [0.56, 0.38], [0.66, 0.24], [0.5, 0.5]], lines: [[0, 1], [1, 2], [1, 3]] },
    { pts: [[-0.6, 0.22], [-0.48, 0.34], [-0.36, 0.3], [-0.3, 0.46], [-0.5, 0.5]], lines: [[0, 1], [1, 2], [2, 3], [1, 4]] },
  ];
  const feltRx = rx * feltK;
  const feltRy = ry * feltK;
  const dust = Array.from({ length: 70 }, () => {
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd()) * 0.92;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r, s: 0.4 + rnd() * 1.1, o: 0.25 + rnd() * 0.5 };
  });
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className={className} style={style} role="img" aria-label="议会桌">
      <defs>
        <radialGradient id={`${id}-shadow`} cx="50%" cy="50%" r="50%">
          <stop offset="0.7" stopColor="#000" stopOpacity={0.55} />
          <stop offset="1" stopColor="#000" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}-side`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={WOOD.deep} />
          <stop offset="0.3" stopColor={WOOD.dark} />
          <stop offset="0.5" stopColor={WOOD.base} />
          <stop offset="0.7" stopColor={WOOD.dark} />
          <stop offset="1" stopColor={WOOD.deep} />
        </linearGradient>
        <radialGradient id={`${id}-wood`} cx="42%" cy="30%" r="75%">
          <stop offset="0" stopColor="#8a5634" />
          <stop offset="0.55" stopColor={WOOD.base} />
          <stop offset="1" stopColor={WOOD.dark} />
        </radialGradient>
        <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency={`${(0.9 / W).toFixed(5)} ${(28 / H).toFixed(4)}`} numOctaves={3} seed={11} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.08  0 0 0 0 0.04  0 0 0 0 0.02  0 0 0 -2.4 1.25" result="g" />
          <feComposite in="g" in2="SourceAlpha" operator="in" />
        </filter>
        <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={BRASS.hi} />
          <stop offset="0.3" stopColor={BRASS.light} />
          <stop offset="0.55" stopColor={BRASS.base} />
          <stop offset="0.8" stopColor={BRASS.dark} />
          <stop offset="1" stopColor={BRASS.mid} />
        </linearGradient>
        <radialGradient id={`${id}-felt`} cx="50%" cy="46%" r="60%">
          <stop offset="0" stopColor="#24356e" />
          <stop offset="0.6" stopColor="#141f4a" />
          <stop offset="1" stopColor="#090f2a" />
        </radialGradient>
        <filter id={`${id}-velvet`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={5} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.6  0 0 0 0 0.7  0 0 0 0 1  0 0 0 -1.6 0.95" result="v" />
          <feComposite in="v" in2="SourceAlpha" operator="in" />
        </filter>
        <radialGradient id={`${id}-lamp`} cx="50%" cy="44%" r="50%">
          <stop offset="0" stopColor={GOLD.light} stopOpacity={0.22} />
          <stop offset="0.6" stopColor={GOLD.light} stopOpacity={0.06} />
          <stop offset="1" stopColor={GOLD.light} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}-feltvig`} cx="50%" cy="50%" r="50%">
          <stop offset="0.75" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.55} />
        </radialGradient>
        <linearGradient id={`${id}-spec`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.22} />
          <stop offset="1" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <clipPath id={`${id}-feltclip`}>
          <ellipse cx={cx} cy={cy} rx={feltRx} ry={feltRy} />
        </clipPath>
      </defs>
      {/* 落影 */}
      <ellipse cx={cx} cy={cy + depth + ry * 0.04} rx={rx * 1.02} ry={ry * 1.04} fill={`url(#${id}-shadow)`} />
      {/* 桌沿侧面 */}
      <path d={`M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy} L${cx + rx} ${cy + depth} A${rx} ${ry} 0 0 1 ${cx - rx} ${cy + depth} Z`} fill={`url(#${id}-side)`} />
      <path d={`M${cx - rx} ${cy + depth * 0.72} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy + depth * 0.72}`} fill="none" stroke={`url(#${id}-brass)`} strokeWidth={depth * 0.16} />
      <path d={`M${cx - rx} ${cy + depth * 0.3} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy + depth * 0.3}`} fill="none" stroke="#000" strokeWidth={1} opacity={0.35} />
      {/* 木沿 */}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id}-wood)`} />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#000" filter={`url(#${id}-grain)`} opacity={0.9} />
      {grain.map((g, i) => (
        <ellipse key={i} cx={cx} cy={cy} rx={rx * g.t} ry={ry * g.t} fill="none" stroke={g.light ? '#c48a5a' : '#1a0c05'} strokeWidth={0.8} opacity={g.o} />
      ))}
      <ellipse cx={cx} cy={cy} rx={rx - 1} ry={ry - 1} fill="none" stroke={`url(#${id}-brass)`} strokeWidth={2.2} />
      {/* 木沿高光 */}
      <path d={`M${cx - rx * 0.86} ${cy - ry * 0.3} A${rx * 0.95} ${ry * 0.95} 0 0 1 ${cx + rx * 0.5} ${cy - ry * 0.84}`} fill="none" stroke="#ffd9a8" strokeWidth={ry * 0.035} strokeLinecap="round" opacity={0.12} />
      {/* 黄铜包边 */}
      <ellipse cx={cx} cy={cy + 2} rx={rx * rimK} ry={ry * rimK} fill="none" stroke="#000" strokeWidth={W * 0.016} opacity={0.4} />
      <ellipse cx={cx} cy={cy} rx={rx * rimK} ry={ry * rimK} fill="none" stroke={`url(#${id}-brass)`} strokeWidth={W * 0.014} />
      <ellipse cx={cx} cy={cy} rx={rx * rimK + W * 0.006} ry={ry * rimK + W * 0.006} fill="none" stroke={BRASS.hi} strokeWidth={0.6} opacity={0.6} />
      {Array.from({ length: studs }, (_, i) => {
        const a = (i / studs) * Math.PI * 2;
        const sx = cx + Math.cos(a) * rx * (rimK + 0.055);
        const sy = cy + Math.sin(a) * ry * (rimK + 0.055);
        const r = W * 0.0042;
        return (
          <g key={i}>
            <ellipse cx={sx} cy={sy + r * 0.5} rx={r * 1.1} ry={r * 0.9} fill="#000" opacity={0.45} />
            <ellipse cx={sx} cy={sy} rx={r} ry={r * 0.85} fill={`url(#${id}-brass)`} />
            <circle cx={sx - r * 0.3} cy={sy - r * 0.3} r={r * 0.3} fill="#fff" opacity={0.7} />
          </g>
        );
      })}
      {/* 绒面 */}
      <ellipse cx={cx} cy={cy} rx={feltRx} ry={feltRy} fill={`url(#${id}-felt)`} />
      <ellipse cx={cx} cy={cy} rx={feltRx} ry={feltRy} fill="#fff" filter={`url(#${id}-velvet)`} opacity={0.06} />
      {/* 星图镶嵌 */}
      <g clipPath={`url(#${id}-feltclip)`}>
        <g transform={`translate(${cx} ${cy}) scale(1 ${k})`} fill="none" stroke={BRASS.base} strokeLinecap="round">
          {[0.94, 0.7, 0.46].map((t, i) => (
            <circle key={t} r={feltRx * t} strokeWidth={i === 0 ? 1.6 : 0.8} opacity={i === 0 ? 0.55 : 0.28} strokeDasharray={i === 2 ? '2 5' : undefined} />
          ))}
          <circle r={feltRx * 0.92} strokeWidth={0.5} opacity={0.4} />
          {Array.from({ length: 72 }, (_, i) => (
            <line key={i} x1={0} y1={-feltRx * 0.94} x2={0} y2={-feltRx * (i % 6 === 0 ? 0.895 : 0.915)} strokeWidth={0.7} opacity={0.4} transform={`rotate(${i * 5})`} />
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <line key={i} x1={0} y1={-feltRx * 0.48} x2={0} y2={-feltRx * 0.69} strokeWidth={0.6} opacity={0.25} transform={`rotate(${i * 45 + 22.5})`} />
          ))}
          {constel.map((c, ci) => (
            <g key={ci}>
              {c.lines.map(([a, b], li) => (
                <line key={li} x1={c.pts[a][0] * feltRx} y1={c.pts[a][1] * feltRx} x2={c.pts[b][0] * feltRx} y2={c.pts[b][1] * feltRx} stroke={BRASS.light} strokeWidth={0.7} opacity={0.35} />
              ))}
              {c.pts.map(([x, y], pi) => (
                <circle key={pi} cx={x * feltRx} cy={y * feltRx} r={pi === 0 ? 2.4 : 1.5} fill={BRASS.hi} stroke="none" opacity={0.75} />
              ))}
            </g>
          ))}
          {dust.map((d, i) => (
            <circle key={i} cx={d.x * feltRx} cy={d.y * feltRx} r={d.s} fill="#dfe6ff" stroke="none" opacity={d.o * 0.5} />
          ))}
        </g>
      </g>
      <ellipse cx={cx} cy={cy} rx={feltRx} ry={feltRy} fill={`url(#${id}-feltvig)`} />
      <ellipse cx={cx} cy={cy} rx={feltRx} ry={feltRy} fill="none" stroke="#000" strokeWidth={3} opacity={0.5} />
      <ellipse cx={cx} cy={cy} rx={feltRx} ry={feltRy} fill="none" stroke={BRASS.dark} strokeWidth={1} />
      {/* 顶灯暖光 */}
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id}-lamp)`} />
      <ellipse cx={cx} cy={cy - ry * 0.55} rx={rx * 0.6} ry={ry * 0.25} fill={`url(#${id}-spec)`} opacity={0.35} />
    </svg>
  );
}
