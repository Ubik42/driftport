// 12 座奇观的手绘插画。
import type { ReactNode } from 'react';
import type { MarvelId } from '../engine/types';
import { GOLD, INK, MIST, SUIT_COLORS, WINDOW_GLOW, hashString, useSvgId, type SizeProp } from './palette';
import { CloudPuff, CloudSea, DistantIsle, FloatingIsland, SkyBackdrop } from './scenery';

export const MARVEL_IDS: MarvelId[] = [
  'sky_lighthouse',
  'cloud_mint',
  'star_archive',
  'storm_bastion',
  'drift_dock',
  'echo_bell',
  'mirror_garden',
  'wind_forge',
  'tide_observatory',
  'gilded_gate',
  'wanderer_inn',
  'sunken_vault',
];

export const MARVEL_NAMES: Record<MarvelId, string> = {
  sky_lighthouse: '天穹灯塔',
  cloud_mint: '云铸币厂',
  star_archive: '星图档案馆',
  storm_bastion: '风暴堡垒',
  drift_dock: '漂流船坞',
  echo_bell: '回声钟楼',
  mirror_garden: '镜湖花园',
  wind_forge: '风之熔炉',
  tide_observatory: '潮汐天文台',
  gilded_gate: '镀金之门',
  wanderer_inn: '旅人客栈',
  sunken_vault: '沉没金库',
};

export interface MarvelArtProps {
  id: MarvelId;
  size?: SizeProp;
  bare?: boolean;
  className?: string;
  title?: string;
}

const M = SUIT_COLORS.marvel;
const WALL = '#e6dcf0';
const WALL_SHADE = '#b7a3cf';
const L = { stroke: GOLD.base, strokeWidth: 0.9, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const G = 72; // 地面

function Isle({ seed, w = 34 }: { seed: number; w?: number }) {
  return <FloatingIsland top={G} halfWidth={w} seed={seed} crystal={M.base} />;
}

function Wall({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={WALL} {...L} />
      <rect x={x + w * 0.72} y={y} width={w * 0.28} height={h} fill={WALL_SHADE} opacity={0.75} />
    </g>
  );
}

function Win({ x, y, w = 3, h = 4.4, lit = true }: { x: number; y: number; w?: number; h?: number; lit?: boolean }) {
  return <path d={`M${x} ${y + h} L${x} ${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} L${x + w} ${y + h} Z`} fill={lit ? WINDOW_GLOW : '#2a2f4a'} stroke={INK.line} strokeWidth={0.4} />;
}

function Door({ x, w = 6, h = 9 }: { x: number; w?: number; h?: number }) {
  return <path d={`M${x} ${G} L${x} ${G - h + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${G - h + w / 2} L${x + w} ${G} Z`} fill="#3e2416" stroke={GOLD.base} strokeWidth={0.7} />;
}

function Star4({ x, y, r, fill = GOLD.light }: { x: number; y: number; r: number; fill?: string }) {
  return <path d={`M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z`} fill={fill} />;
}

// ---------- 12 座奇观 ----------

function SkyLighthouse({ id, seed }: { id: string; seed: number }) {
  const beams = [SUIT_COLORS.trade.base, SUIT_COLORS.shrine.base, SUIT_COLORS.academy.base, SUIT_COLORS.guard.base, M.light];
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-lamp`}>
          <stop offset="0" stopColor="#fff6d0" />
          <stop offset="0.4" stopColor={WINDOW_GLOW} stopOpacity={0.6} />
          <stop offset="1" stopColor={WINDOW_GLOW} stopOpacity={0} />
        </radialGradient>
      </defs>
      {beams.map((c, i) => {
        const a = -150 + i * 30;
        return <path key={i} d="M0 0 L60 -5 L60 5 Z" fill={c} opacity={0.45} transform={`translate(50 19) rotate(${a})`} />;
      })}
      <circle cx={50} cy={19} r={14} fill={`url(#${id}-lamp)`} />
      <Isle seed={seed} w={30} />
      <path d="M43 72 L46 26 L54 26 L57 72 Z" fill={WALL} {...L} />
      <path d="M51 26 L54 26 L57 72 L52 72 Z" fill={WALL_SHADE} opacity={0.7} />
      {[34, 46, 58].map((y) => (
        <path key={y} d={`M${45.4 - (y - 26) * 0.065} ${y} L${54.6 + (y - 26) * 0.065} ${y} L${54.9 + (y - 26) * 0.065} ${y + 5} L${45.1 - (y - 26) * 0.065} ${y + 5} Z`} fill={M.base} />
      ))}
      <Win x={48.6} y={40} w={2.8} />
      <Door x={47} w={6} h={8} />
      <rect x={42} y={24} width={16} height={2.4} fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.5} />
      <rect x={45} y={14} width={10} height={10} fill="#fff1c2" {...L} />
      <path d="M48.3 14 L48.3 24 M51.7 14 L51.7 24" stroke={GOLD.dark} strokeWidth={0.6} />
      <path d="M44 14 Q50 4 56 14 Z" fill={M.base} {...L} />
      <circle cx={50} cy={6.5} r={1.4} fill={GOLD.light} />
      <path d="M30 72 L34 68 L38 72 Z M62 72 L66 66 L70 72 Z" fill="#3f8f6a" />
    </g>
  );
}

function CloudMint({ seed }: { seed: number }) {
  return (
    <g>
      <Isle seed={seed} />
      {/* 坠落的金币 */}
      {[[26, 80], [30, 88], [72, 84], [68, 93], [76, 76]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={2.2} ry={1.4} fill={GOLD.base} stroke={GOLD.light} strokeWidth={0.4} transform={`rotate(${i * 25} ${x} ${y})`} />
      ))}
      {/* 烟囱 */}
      <rect x={30} y={34} width={5} height={20} fill={M.dark} {...L} />
      <rect x={66} y={30} width={5} height={24} fill={M.dark} {...L} />
      <CloudPuff x={34} y={30} s={0.6} opacity={0.6} />
      <CloudPuff x={70} y={26} s={0.7} opacity={0.6} />
      <Wall x={26} y={46} w={48} h={26} />
      <path d="M23 46 L50 34 L77 46 Z" fill={M.base} {...L} />
      <path d="M50 34 L77 46 L52 46 Z" fill={M.dark} opacity={0.45} />
      {/* 大金币徽 */}
      <circle cx={50} cy={57} r={10} fill={GOLD.base} stroke={GOLD.light} strokeWidth={1.2} />
      <circle cx={50} cy={57} r={7.2} fill="none" stroke={GOLD.dark} strokeWidth={0.8} />
      <path d="M50 51.5 L50 62 M50 52 Q55.5 55 50 59.5 Z" fill={GOLD.dark} stroke={GOLD.dark} strokeWidth={0.8} />
      <path d="M45.5 61 Q50 63.5 54.5 61" fill="none" stroke={GOLD.dark} strokeWidth={0.8} />
      <Win x={30} y={52} />
      <Win x={66} y={52} />
      <Door x={33} w={5} h={8} />
      {/* 金币堆 */}
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={66} cy={70 - i * 1.8} rx={4} ry={1.4} fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.4} />
      ))}
    </g>
  );
}

function StarArchive({ seed }: { seed: number }) {
  return (
    <g>
      <g stroke={M.light} strokeWidth={0.5} opacity={0.6} fill="none">
        <path d="M10 20 L20 12 L30 18 M72 12 L82 20 L92 14" />
      </g>
      {[[10, 20], [20, 12], [30, 18], [72, 12], [82, 20], [92, 14]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1} fill="#fff" />
      ))}
      <Isle seed={seed} />
      <Wall x={24} y={48} w={52} h={24} />
      {[29, 37, 59, 67].map((x) => (
        <Win key={x} x={x} y={54} w={4} h={10} />
      ))}
      <Door x={46} w={8} h={12} />
      <rect x={22} y={45} width={56} height={3} fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.5} />
      <path d="M30 45 A20 16 0 0 1 70 45 Z" fill={M.base} {...L} />
      <path d="M50 29 A20 16 0 0 1 70 45 L54 45 Q56 36 50 29 Z" fill={M.dark} opacity={0.45} />
      {/* 浑天环 */}
      <g transform="translate(50 18)">
        <circle r={13} fill="none" stroke={GOLD.base} strokeWidth={1.3} />
        <ellipse rx={13} ry={4.5} fill="none" stroke={GOLD.light} strokeWidth={1} transform="rotate(-25)" />
        <ellipse rx={4.5} ry={13} fill="none" stroke={GOLD.light} strokeWidth={0.8} transform="rotate(-25)" />
        <Star4 x={0} y={0} r={4.5} fill="#fff4c4" />
        <circle cx={11.5} cy={-6} r={1.4} fill={M.light} />
      </g>
      <line x1={50} y1={31} x2={50} y2={29} stroke={GOLD.base} strokeWidth={1} />
    </g>
  );
}

function StormBastion({ seed }: { seed: number }) {
  return (
    <g>
      <g fill="#3a3456" stroke={MIST.dark} strokeWidth={0.6}>
        <CloudPuff x={36} y={20} s={1.6} fill="#3d3a5e" stroke={MIST.dark} />
        <CloudPuff x={66} y={16} s={1.5} fill="#46426a" stroke={MIST.dark} />
      </g>
      <g stroke={MIST.base} strokeWidth={0.5} opacity={0.5}>
        {[20, 28, 36, 72, 80].map((x) => (
          <line key={x} x1={x} y1={22} x2={x - 3} y2={34} />
        ))}
      </g>
      <path d="M58 18 L52 30 L57 30 L50 42 L62 27 L57 27 L62 18 Z" fill="#fff3a6" stroke={GOLD.base} strokeWidth={0.6} />
      <path d="M30 20 L27 27 L30 27 L26 34" fill="none" stroke="#fff3a6" strokeWidth={1} />
      <Isle seed={seed} w={36} />
      {/* 双塔 */}
      {[18, 70].map((x) => (
        <g key={x}>
          <Wall x={x} y={40} w={12} h={32} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={x - 1 + i * 5} y={36} width={4} height={4} fill={M.base} {...L} strokeWidth={0.6} />
          ))}
          <rect x={x + 5} y={48} width={1.6} height={5} fill={WINDOW_GLOW} />
        </g>
      ))}
      <Wall x={28} y={48} w={44} h={24} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={28 + i * 7.6} y={44} width={5} height={4} fill={M.base} {...L} strokeWidth={0.6} />
      ))}
      <path d="M44 72 L44 62 A6 6 0 0 1 56 62 L56 72 Z" fill="#3e2416" stroke={GOLD.base} strokeWidth={0.8} />
      <path d="M44 64 L56 64 M44 68 L56 68 M48 58 L48 72 M52 58 L52 72" stroke={GOLD.dark} strokeWidth={0.5} />
      {/* 盾徽 */}
      <path d="M45 50 L55 50 L55 54 Q55 58 50 60 Q45 58 45 54 Z" fill={M.base} stroke={GOLD.light} strokeWidth={0.7} />
      <path d="M51 51 L48.5 55 L50.5 55 L49 58.5" fill="none" stroke={GOLD.light} strokeWidth={0.8} />
      {/* 避雷针 */}
      <line x1={24} y1={36} x2={24} y2={28} stroke={GOLD.light} strokeWidth={0.8} />
    </g>
  );
}

function DriftDock({ seed }: { seed: number }) {
  return (
    <g>
      <Isle seed={seed} w={26} />
      {/* 栈桥 */}
      <rect x={52} y={70} width={40} height={2.6} fill="#8a5a32" stroke={GOLD.base} strokeWidth={0.6} />
      {[60, 72, 84].map((x) => (
        <line key={x} x1={x} y1={72.6} x2={x - 2} y2={80} stroke="#6a4224" strokeWidth={1} />
      ))}
      {/* 吊臂 */}
      <path d="M30 72 L30 40 L52 34" fill="none" stroke="#9a6a38" strokeWidth={1.8} />
      <path d="M30 46 L44 37" stroke="#9a6a38" strokeWidth={0.9} />
      <line x1={52} y1={34} x2={52} y2={46} stroke={GOLD.light} strokeWidth={0.5} />
      <rect x={49.5} y={46} width={5} height={4} fill="#b07a44" stroke={GOLD.dark} strokeWidth={0.4} />
      {/* 仓库 */}
      <Wall x={22} y={56} w={22} h={16} />
      <path d="M20 56 Q33 46 46 56 Z" fill={M.base} {...L} />
      <rect x={29} y={62} width={8} height={10} fill="#3e2416" stroke={GOLD.base} strokeWidth={0.6} />
      {/* 飞艇 */}
      <g>
        <line x1={64} y1={46} x2={60} y2={70} stroke={GOLD.light} strokeWidth={0.4} />
        <line x1={84} y1={46} x2={88} y2={70} stroke={GOLD.light} strokeWidth={0.4} />
        <ellipse cx={74} cy={34} rx={20} ry={9} fill={M.base} {...L} />
        <path d="M60 34 Q74 26 88 34" fill="none" stroke={M.light} strokeWidth={0.7} />
        <path d="M64 27 L64 41 M74 25 L74 43 M84 27 L84 41" stroke={GOLD.base} strokeWidth={0.6} opacity={0.8} />
        <path d="M54 34 L50 28 L50 40 Z" fill={M.dark} {...L} />
        <path d="M68 42 L70 46 L80 46 L82 42" fill="none" stroke={GOLD.dark} strokeWidth={0.5} />
        <rect x={68} y={46} width={14} height={5} rx={1.5} fill="#8a5a32" stroke={GOLD.base} strokeWidth={0.6} />
        <circle cx={72} cy={48.5} r={0.9} fill={WINDOW_GLOW} />
        <circle cx={75.5} cy={48.5} r={0.9} fill={WINDOW_GLOW} />
        <circle cx={79} cy={48.5} r={0.9} fill={WINDOW_GLOW} />
        <path d="M95 31 L95 37" stroke={GOLD.light} strokeWidth={1.4} strokeLinecap="round" />
      </g>
    </g>
  );
}

function EchoBell({ seed }: { seed: number }) {
  return (
    <g>
      <g fill="none" stroke={M.light} strokeWidth={1} strokeLinecap="round">
        {[0, 1, 2].map((i) => (
          <g key={i} opacity={0.75 - i * 0.2}>
            <path d={`M${30 - i * 7} ${18 + i * -2} Q${24 - i * 8} ${32} ${30 - i * 7} ${46 + i * 2}`} />
            <path d={`M${70 + i * 7} ${18 + i * -2} Q${76 + i * 8} ${32} ${70 + i * 7} ${46 + i * 2}`} />
          </g>
        ))}
      </g>
      <Isle seed={seed} w={28} />
      <Wall x={38} y={42} w={24} h={30} />
      <Win x={44} y={50} w={3} />
      <Win x={52.5} y={50} w={3} />
      <Door x={46.5} w={7} h={10} />
      {/* 钟室 */}
      <rect x={36} y={38} width={28} height={4} fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.5} />
      <path d="M38 38 L38 20 L62 20 L62 38 Z" fill={WALL} {...L} />
      <path d="M41 38 L41 27 A9 9 0 0 1 59 27 L59 38 Z" fill="#1c1840" />
      <path d="M43.5 35 Q44 24 50 23.5 Q56 24 56.5 35 L58 37 L42 37 Z" fill={GOLD.base} stroke={GOLD.light} strokeWidth={0.8} />
      <path d="M45 31 Q50 30 55 31" fill="none" stroke={GOLD.dark} strokeWidth={0.6} />
      <circle cx={50} cy={37.5} r={1.4} fill={GOLD.dark} />
      <path d="M35 20 L50 8 L65 20 Z" fill={M.base} {...L} />
      <path d="M50 8 L65 20 L52 20 Z" fill={M.dark} opacity={0.45} />
      <line x1={50} y1={8} x2={50} y2={3} stroke={GOLD.base} strokeWidth={0.8} />
      <circle cx={50} cy={3} r={1.1} fill={GOLD.light} />
    </g>
  );
}

function MirrorGarden({ id, seed }: { id: string; seed: number }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-pond`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9fb2ff" />
          <stop offset="1" stopColor="#3b2f7a" />
        </linearGradient>
      </defs>
      <path d="M60 20 A10 10 0 1 1 70 10 A7.5 7.5 0 1 0 60 20 Z" fill="#fff3c8" />
      <Isle seed={seed} w={38} />
      {/* 拱架 */}
      <path d="M30 70 L30 46 A20 18 0 0 1 70 46 L70 70" fill="none" stroke={GOLD.base} strokeWidth={2} />
      <path d="M30 46 A20 18 0 0 1 70 46" fill="none" stroke={M.light} strokeWidth={0.8} strokeDasharray="2 2" />
      {[34, 42, 50, 58, 66].map((x, i) => (
        <circle key={x} cx={x} cy={40 - (i === 2 ? 10 : i % 2 ? 6 : 0)} r={1.6} fill={i % 2 ? '#f5a3c7' : M.light} />
      ))}
      {/* 树 */}
      {[[20, 60, 7], [82, 62, 6], [26, 66, 4.5]].map(([x, y, r], i) => (
        <g key={i}>
          <rect x={x - 0.8} y={y} width={1.6} height={72 - y} fill="#6a4a2a" />
          <circle cx={x} cy={y - r * 0.4} r={r} fill={i === 1 ? '#3f9a7a' : '#7a58b8'} stroke={GOLD.dark} strokeWidth={0.5} />
          <circle cx={x - r * 0.35} cy={y - r * 0.75} r={r * 0.35} fill="#fff" opacity={0.2} />
        </g>
      ))}
      {/* 镜湖 */}
      <ellipse cx={50} cy={68} rx={17} ry={4.5} fill={`url(#${id}-pond)`} stroke={GOLD.light} strokeWidth={0.9} />
      <path d="M52 70.5 A3 2.2 0 1 1 55 66.5 A2.2 1.6 0 1 0 52 70.5 Z" fill="#fff3c8" opacity={0.9} />
      <path d="M38 68 L44 68 M58 69.5 L62 69.5" stroke="#fff" strokeWidth={0.5} opacity={0.7} />
    </g>
  );
}

function WindForge({ seed }: { seed: number }) {
  return (
    <g>
      <Isle seed={seed} />
      {/* 风车 */}
      <g transform="translate(36 24) rotate(18)">
        {[0, 90, 180, 270].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <rect x={-0.6} y={-20} width={1.2} height={20} fill="#8a5a32" />
            <path d="M0.6 -19 L7 -18 L6 -5 L0.6 -4 Z" fill="#efe6d4" stroke={GOLD.base} strokeWidth={0.6} />
          </g>
        ))}
        <circle r={2.4} fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.6} />
      </g>
      <path d="M28 72 L31 30 L41 30 L44 72 Z" fill={WALL} {...L} />
      <path d="M38 30 L41 30 L44 72 L40 72 Z" fill={WALL_SHADE} opacity={0.7} />
      <Win x={34.5} y={40} />
      {/* 熔炉 */}
      <Wall x={44} y={48} w={30} h={24} />
      <path d="M42 48 L76 48 L72 42 L46 42 Z" fill={M.base} {...L} />
      <rect x={64} y={28} width={6} height={14} fill={M.dark} {...L} />
      <path d="M67 28 Q62 22 66 16 Q66 22 70 20 Q72 24 67 28 Z" fill="#ff9a3c" />
      <path d="M67 27 Q65 23 67 20 Q68 23 69 24 Q69 26 67 27 Z" fill="#ffe27a" />
      <path d="M50 72 L50 62 A7 7 0 0 1 64 62 L64 72 Z" fill="#2a1408" stroke={GOLD.base} strokeWidth={0.8} />
      <path d="M52 72 L52 64 A5 5 0 0 1 62 64 L62 72 Z" fill="#ff8a2a" />
      <path d="M54 72 Q57 64 60 72 Z" fill="#ffe27a" />
      {/* 铁砧与火星 */}
      <path d="M78 66 L88 66 L86 68 L84 68 L84 70 L86 72 L80 72 L82 70 L82 68 L79 68 Z" fill="#4a4a5e" stroke={GOLD.base} strokeWidth={0.5} />
      {[[80, 60], [84, 58], [88, 62], [76, 58]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={0.7} fill="#ffd27a" />
      ))}
    </g>
  );
}

function TideObservatory({ seed }: { seed: number }) {
  return (
    <g>
      <circle cx={78} cy={20} r={11} fill="#efe4ff" />
      <circle cx={73} cy={17} r={10} fill={INK.deep} opacity={0.9} />
      <g fill="none" stroke={M.light} strokeWidth={0.9} opacity={0.55} strokeLinecap="round">
        <path d="M4 36 q6 -4 12 0 t12 0 t12 0" />
        <path d="M60 44 q6 -4 12 0 t12 0 t12 0" />
        <path d="M8 50 q5 -3 10 0 t10 0" />
      </g>
      <Isle seed={seed} />
      <Wall x={36} y={34} w={18} h={38} />
      <Win x={43.5} y={42} />
      <Win x={43.5} y={54} />
      <Door x={42} w={6} h={9} />
      <rect x={34} y={31} width={22} height={3} fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.5} />
      <path d="M36 31 A9 9 0 0 1 54 31 Z" fill={M.base} {...L} />
      {/* 望远镜 */}
      <g transform="translate(47 25) rotate(-28)">
        <rect x={0} y={-2} width={22} height={4} fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.6} />
        <rect x={19} y={-2.8} width={4} height={5.6} fill={GOLD.light} stroke={GOLD.dark} strokeWidth={0.6} />
        <rect x={8} y={-2.4} width={1.4} height={4.8} fill={GOLD.dark} />
      </g>
      {/* 潮汐刻度侧楼 */}
      <Wall x={56} y={52} w={16} h={20} />
      <path d="M54 52 L64 44 L74 52 Z" fill={M.base} {...L} />
      <circle cx={64} cy={61} r={4} fill="#1c1840" stroke={GOLD.light} strokeWidth={0.8} />
      <path d="M60.5 61 q1.75 -2 3.5 0 t3.5 0" fill="none" stroke={M.light} strokeWidth={0.8} />
      {/* 云浪环 */}
      <path d="M10 82 q5 -5 10 0 q5 -5 10 0 q5 -5 10 0 q5 -5 10 0 q5 -5 10 0 q5 -5 10 0 q5 -5 10 0 q5 -5 10 0" fill="none" stroke={MIST.light} strokeWidth={1.4} opacity={0.6} strokeLinecap="round" />
    </g>
  );
}

function GildedGate({ id, seed }: { id: string; seed: number }) {
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-portal`} cx="50%" cy="60%" r="60%">
          <stop offset="0" stopColor="#fff4c8" />
          <stop offset="0.6" stopColor={M.light} />
          <stop offset="1" stopColor={M.dark} />
        </radialGradient>
      </defs>
      <g opacity={0.35}>
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d="M50 46 L48 0 L52 0 Z" fill={GOLD.light} transform={`rotate(${i * 22.5} 50 46)`} />
        ))}
      </g>
      <Isle seed={seed} w={36} />
      {/* 台阶 */}
      <rect x={26} y={68} width={48} height={4} fill={GOLD.dark} stroke={GOLD.base} strokeWidth={0.5} />
      <rect x={30} y={65} width={40} height={3} fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.5} />
      <path d="M38 65 L38 42 A12 12 0 0 1 62 42 L62 65 Z" fill={`url(#${id}-portal)`} />
      {/* 门柱与拱 */}
      <rect x={30} y={34} width={8} height={31} fill={GOLD.base} stroke={GOLD.light} strokeWidth={0.8} />
      <rect x={62} y={34} width={8} height={31} fill={GOLD.base} stroke={GOLD.light} strokeWidth={0.8} />
      <path d="M33 37 L33 62 M67 37 L67 62" stroke={GOLD.dark} strokeWidth={0.7} />
      <path d="M28 36 A22 22 0 0 1 72 36 L62 36 A12 12 0 0 0 38 36 Z" fill={GOLD.base} stroke={GOLD.light} strokeWidth={0.8} />
      <path d="M32 33 A18 18 0 0 1 68 33" fill="none" stroke={GOLD.dark} strokeWidth={0.6} />
      <path d="M50 13 L54 18 L50 24 L46 18 Z" fill={M.base} stroke={GOLD.light} strokeWidth={0.8} />
      <circle cx={34} cy={33} r={2.6} fill={GOLD.light} />
      <circle cx={66} cy={33} r={2.6} fill={GOLD.light} />
      <Star4 x={50} y={50} r={4} fill="#fff" />
    </g>
  );
}

function WandererInn({ seed }: { seed: number }) {
  return (
    <g>
      {/* 系留气球 */}
      <line x1={82} y1={42} x2={74} y2={70} stroke={GOLD.light} strokeWidth={0.4} />
      <ellipse cx={82} cy={30} rx={7} ry={8.5} fill={M.base} {...L} />
      <path d="M82 21.5 Q78 30 82 38.5 Q86 30 82 21.5" fill="none" stroke={M.light} strokeWidth={0.6} />
      <rect x={80} y={40} width={4} height={2.6} fill="#8a5a32" />
      <Isle seed={seed} />
      <CloudPuff x={34} y={22} s={0.7} opacity={0.5} />
      <rect x={30} y={26} width={5} height={14} fill="#8a6a5a" {...L} />
      <Wall x={24} y={46} w={44} h={26} />
      {/* 木构 */}
      <path d="M24 58 L68 58 M34 46 L34 72 M56 46 L56 72 M24 46 L34 58 M68 46 L56 58" stroke="#7a4a26" strokeWidth={1} />
      <path d="M20 46 L46 28 L72 46 Z" fill={M.base} {...L} />
      <path d="M46 28 L72 46 L48 46 Z" fill={M.dark} opacity={0.45} />
      <rect x={40} y={36} width={6} height={5} fill={WINDOW_GLOW} stroke={INK.line} strokeWidth={0.4} />
      <rect x={27} y={50} width={5} height={5} fill={WINDOW_GLOW} stroke={INK.line} strokeWidth={0.4} />
      <rect x={60} y={50} width={5} height={5} fill={WINDOW_GLOW} stroke={INK.line} strokeWidth={0.4} />
      <rect x={27} y={62} width={5} height={5} fill={WINDOW_GLOW} stroke={INK.line} strokeWidth={0.4} />
      <Door x={42} w={8} h={12} />
      {/* 招牌 */}
      <line x1={68} y1={52} x2={76} y2={52} stroke="#7a4a26" strokeWidth={1} />
      <rect x={71} y={54} width={8} height={6} rx={1} fill="#c48a4c" stroke={GOLD.base} strokeWidth={0.6} />
      <path d="M73 58.5 L73 55.5 L75 55.5 L75 57.5 L77 57.5 L77 58.5 Z" fill="#3e2416" />
      <line x1={72} y1={52} x2={72} y2={54} stroke={GOLD.dark} strokeWidth={0.4} />
      <line x1={78} y1={52} x2={78} y2={54} stroke={GOLD.dark} strokeWidth={0.4} />
      {/* 路灯 */}
      {[18, 84].map((x) => (
        <g key={x}>
          <line x1={x} y1={72} x2={x} y2={62} stroke="#3e2416" strokeWidth={0.8} />
          <rect x={x - 1.4} y={59} width={2.8} height={3.4} fill={WINDOW_GLOW} stroke={GOLD.dark} strokeWidth={0.4} />
          <circle cx={x} cy={60.7} r={4} fill={WINDOW_GLOW} opacity={0.2} />
        </g>
      ))}
    </g>
  );
}

function SunkenVault({ seed }: { seed: number }) {
  return (
    <g>
      <Isle seed={seed} w={38} />
      {/* 岩面 */}
      <path d="M22 72 L24 46 Q50 36 76 46 L78 72 Z" fill="#5f5880" stroke={GOLD.dark} strokeWidth={0.8} />
      <path d="M56 40 Q70 41 76 46 L78 72 L62 72 Z" fill="#3a3456" opacity={0.6} />
      {/* 金库圆门 */}
      <circle cx={50} cy={60} r={15} fill={GOLD.dark} stroke={GOLD.light} strokeWidth={1.2} />
      <circle cx={50} cy={60} r={12} fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.8} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return <circle key={i} cx={50 + Math.cos(a) * 13.5} cy={60 + Math.sin(a) * 13.5} r={0.8} fill={GOLD.light} />;
      })}
      <g stroke={GOLD.dark} strokeWidth={1.4} strokeLinecap="round">
        <line x1={50} y1={53} x2={50} y2={67} />
        <line x1={43} y1={60} x2={57} y2={60} />
        <line x1={45} y1={55} x2={55} y2={65} />
        <line x1={55} y1={55} x2={45} y2={65} />
      </g>
      <circle cx={50} cy={60} r={3} fill={M.base} stroke={GOLD.light} strokeWidth={0.8} />
      {/* 铁链 */}
      <path d="M24 50 Q30 58 36 52" fill="none" stroke="#8e98ad" strokeWidth={1} strokeDasharray="1.6 1" />
      <path d="M76 50 Q70 58 64 52" fill="none" stroke="#8e98ad" strokeWidth={1} strokeDasharray="1.6 1" />
      <Star4 x={36} y={44} r={2.4} />
      <Star4 x={66} y={48} r={1.8} />
      {/* 云海淹没 */}
      <path d="M0 70 q6 -6 12 0 q6 -7 13 0 q6 -5 12 0 q7 -7 14 0 q6 -6 12 0 q6 -5 12 0 q7 -6 13 0 q6 -5 12 0 L100 100 L0 100 Z" fill={MIST.base} opacity={0.85} stroke={MIST.light} strokeWidth={0.8} />
      <path d="M0 80 q7 -5 14 0 q7 -6 14 0 q7 -5 14 0 q7 -6 14 0 q7 -5 14 0 q7 -6 14 0 q7 -5 16 0 L100 100 L0 100 Z" fill={MIST.light} opacity={0.75} />
    </g>
  );
}

const DRAW: Record<MarvelId, (id: string, seed: number) => ReactNode> = {
  sky_lighthouse: (id, s) => <SkyLighthouse id={id} seed={s} />,
  cloud_mint: (_id, s) => <CloudMint seed={s} />,
  star_archive: (_id, s) => <StarArchive seed={s} />,
  storm_bastion: (_id, s) => <StormBastion seed={s} />,
  drift_dock: (_id, s) => <DriftDock seed={s} />,
  echo_bell: (_id, s) => <EchoBell seed={s} />,
  mirror_garden: (id, s) => <MirrorGarden id={id} seed={s} />,
  wind_forge: (_id, s) => <WindForge seed={s} />,
  tide_observatory: (_id, s) => <TideObservatory seed={s} />,
  gilded_gate: (id, s) => <GildedGate id={id} seed={s} />,
  wanderer_inn: (_id, s) => <WandererInn seed={s} />,
  sunken_vault: (_id, s) => <SunkenVault seed={s} />,
};

/** 奇观插画。 */
export function MarvelArt({ id, size = 120, bare = false, className, title }: MarvelArtProps) {
  const sid = useSvgId(`mv-${id}`);
  const seed = hashString(id);
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} role="img" aria-label={title ?? MARVEL_NAMES[id]} preserveAspectRatio="xMidYMid slice">
      {!bare && <SkyBackdrop id={sid} top="#120c2e" bottom="#3d1f62" seed={seed} glow={M.base} stars={18} />}
      {!bare && id !== 'sunken_vault' && (
        <g>
          <DistantIsle x={12} y={58} s={0.8} fill="#4a3a7a" />
          <DistantIsle x={90} y={50} s={0.6} fill="#4a3a7a" opacity={0.45} />
        </g>
      )}
      {DRAW[id](sid, seed)}
      {!bare && id !== 'sunken_vault' && <CloudSea y={94} opacity={0.4} />}
    </svg>
  );
}
