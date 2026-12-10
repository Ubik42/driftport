// 12 座奇观的专属插画：紫色星云夜空、金箔光芒、粒子星点，比常规建筑更华丽。
import type { ReactNode } from 'react';
import type { MarvelId } from '../engine/types';
import { hashString, seededRandom, useSvgId, type SizeProp } from './palette';
import { ArtFrame, Isle, useArt } from './scenery';
import {
  Anchor,
  BRASS,
  Block,
  Cloud,
  CoolGlow,
  Crenel,
  Door,
  Dome,
  GableEnd,
  Glow,
  HipRoof,
  INKL,
  IRON,
  LIT,
  LIT_HI,
  Lantern,
  MOONRIM,
  Pennant,
  Rope,
  STONE,
  Sparkle,
  Spire,
  Steps,
  WOOD,
  Win,
  ln,
  thin,
} from './buildings/kit';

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

/** 金箔光芒 + 光环 + 粒子星点（奇观共用的背景华彩）。 */
function Radiance({ seed, cx = 50, cy = 34, rays = 18, ring = 27 }: { seed: number; cx?: number; cy?: number; rays?: number; ring?: number }) {
  const { u } = useArt();
  const rnd = seededRandom(seed ^ 0x2545f491);
  const parts: ReactNode[] = [];
  for (let i = 0; i < 22; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 14 + rnd() * 30;
    const x = cx + Math.cos(a) * r * 1.2;
    const y = cy + Math.sin(a) * r * 0.8;
    if (y > 60) continue;
    const big = rnd() > 0.78;
    parts.push(big ? <Sparkle key={i} x={x} y={y} r={0.9 + rnd() * 0.9} fill={rnd() > 0.5 ? '#fff1c0' : '#f2d6ff'} o={0.9} /> : <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={(0.3 + rnd() * 0.35).toFixed(2)} fill="#ffe7a0" opacity={(0.5 + rnd() * 0.5).toFixed(2)} />);
  }
  return (
    <g>
      <g opacity={0.16}>
        {Array.from({ length: rays }, (_, i) => (
          <path key={i} d={`M${cx} ${cy} L${cx - 1.6} ${cy - 60} L${cx + 1.6} ${cy - 60} Z`} fill="#ffe7a0" transform={`rotate(${(i * 360) / rays + 5} ${cx} ${cy})`} />
        ))}
      </g>
      <circle cx={cx} cy={cy} r={ring} fill="none" stroke={u('gold')} strokeWidth={0.5} opacity={0.4} />
      <circle cx={cx} cy={cy} r={ring + 2} fill="none" stroke="#ffe7a0" strokeWidth={0.25} strokeDasharray="0.8 1.6" opacity={0.45} />
      {parts}
    </g>
  );
}

/** 金箔饰边条。 */
function GoldBand({ x, y, w, h = 1.6 }: { x: number; y: number; w: number; h?: number }) {
  const { u } = useArt();
  return <rect x={x} y={y} width={w} height={h} fill={u('gold')} {...thin} />;
}

// ---------- 12 座奇观 ----------

function SkyLighthouse({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  const beams = ['#e8a52a', '#25ad94', '#566fe2', '#cf4338', '#dcb6f8'];
  return (
    <g>
      {beams.map((c, i) => {
        const a = [-168, -150, -24, -6, -90][i];
        return <path key={i} d="M0 0 L64 -4.6 L64 4.6 Z" fill={c} opacity={0.32} transform={`translate(50 17.6) rotate(${a})`} />;
      })}
      <Radiance seed={seed} cy={18} ring={16} rays={0} />
      <Glow x={50} y={17.6} r={18} />
      <Isle cx={50} top={64} w={28} depth={12} seed={seed} />
      {/* 守塔人小屋 */}
      <Block x={27} y={55} w={10} h={9} d={3} />
      <GableEnd x={27} y={55} w={10} h={5} />
      <Win x={29} y={57.6} w={2} h={3} arch={false} />
      <Door x={33} y={64} w={2.6} h={4} />
      {/* 塔身 */}
      <path d="M43 64 L45.6 26 L54.4 26 L57 64 Z" fill={u('wall')} {...ln} />
      {[0, 1, 2].map((i) => {
        const y0 = 30 + i * 12;
        return <path key={i} d={`M${45.3 - (y0 - 26) * 0.068} ${y0 + 5} L${54.7 + (y0 - 26) * 0.068} ${y0} L${54.9 + (y0 - 26) * 0.068} ${y0 + 4.4} L${45.1 - (y0 - 26) * 0.068} ${y0 + 9.4} Z`} fill={tone.roof} {...thin} />;
      })}
      <path d="M51.8 26 L54.4 26 L57 64 L53 64 Z" fill={tone.roofSide} opacity={0.35} />
      <path d="M43.7 63 L46.1 26.6" stroke={MOONRIM} strokeWidth={0.45} opacity={0.7} />
      <Win x={48.8} y={44} w={2.4} h={3.4} />
      <Door x={47.6} y={64} w={4.8} h={6.4} lit />
      {/* 回廊与灯室 */}
      <GoldBand x={41.6} y={24.4} w={16.8} h={1.8} />
      <path d="M42.4 24.4 V22 H57.6 V24.4 M45 22 V24.4 M48 22 V24.4 M51 22 V24.4 M54 22 V24.4" fill="none" stroke={BRASS.base} strokeWidth={0.35} />
      <rect x={45} y={13.6} width={10} height={8.4} fill={LIT_HI} {...ln} />
      <circle cx={50} cy={17.8} r={2.6} fill="#fff" />
      <path d="M48.3 13.6 V22 M51.7 13.6 V22" stroke={BRASS.dark} strokeWidth={0.5} />
      <Dome cx={50} y={13.6} r={6} ry={5.4} finial={false} />
      <line x1={50} y1={8} x2={50} y2={4} stroke={BRASS.base} strokeWidth={0.6} />
      <Sparkle x={50} y={3.4} r={1.8} fill={BRASS.light} />
    </g>
  );
}

function CloudMint({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  const rain = [
    [14, 50, 20],
    [18, 58, -30],
    [12, 66, 50],
    [86, 48, 10],
    [82, 57, -40],
    [88, 65, 30],
    [20, 42, 70],
    [80, 40, -10],
  ];
  return (
    <g>
      <Radiance seed={seed} cy={30} />
      {/* 金云：铸币厂把云炼成金币 */}
      <Glow x={50} y={16} r={20} o={0.45} />
      <Cloud x={42} y={20} s={1.5} fill="#f2d48a" />
      <Cloud x={60} y={18} s={1.3} fill="#ecc463" />
      <Cloud x={52} y={14} s={1} fill="#fff1c0" />
      <path d="M26 12.4 Q32 8 40 10" fill="none" stroke="#fff" strokeWidth={0.5} opacity={0.8} />
      {rain.map(([x, y, r], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={2} ry={1.2} fill={u('gold')} stroke={BRASS.dark} strokeWidth={0.3} transform={`rotate(${r} ${x} ${y})`} />
          {i % 3 === 0 && <Sparkle x={x + 1.4} y={y - 1.4} r={1} />}
        </g>
      ))}
      <Isle cx={50} top={64} w={34} depth={12} seed={seed} />
      {/* 两根吸云烟囱 */}
      {[30, 66].map((x) => (
        <g key={x}>
          <rect x={x} y={24} width={4.6} height={16} fill={tone.roofSide} {...ln} />
          <GoldBand x={x - 0.8} y={23} w={6.2} h={1.6} />
          <path d={`M${x + 2.3} 23 Q${x + 2} 20 ${x + (x < 50 ? 5 : -1)} 18.6`} fill="none" stroke="#fff1c0" strokeWidth={1.2} opacity={0.7} strokeLinecap="round" />
        </g>
      ))}
      {/* 主厂房 */}
      <Block x={22} y={40} w={52} h={24} d={5} />
      <HipRoof x={22} y={40} w={52} h={7} d={5} />
      <path d="M28 33.4 H68" stroke={u('gold')} strokeWidth={1.1} />
      <Win x={26} y={45} w={3.2} h={6.4} mullion />
      <Win x={26} y={55} w={3.2} h={5} />
      <Win x={66.8} y={45} w={3.2} h={6.4} mullion />
      <Win x={66.8} y={55} w={3.2} h={5} />
      {/* 大金币徽 */}
      <Glow x={48} y={50} r={15} o={0.55} />
      <circle cx={48} cy={50} r={10.4} fill={u('gold')} {...ln} />
      <circle cx={48} cy={50} r={8.2} fill="none" stroke={BRASS.dark} strokeWidth={0.6} />
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i * Math.PI) / 12;
        return <line key={i} x1={48 + Math.cos(a) * 9.2} y1={50 + Math.sin(a) * 9.2} x2={48 + Math.cos(a) * 10.2} y2={50 + Math.sin(a) * 10.2} stroke={BRASS.dark} strokeWidth={0.35} />;
      })}
      <path d="M48 43.4 L49.8 48.2 L54.6 50 L49.8 51.8 L48 56.6 L46.2 51.8 L41.4 50 L46.2 48.2 Z" fill={tone.roof} {...thin} />
      <path d="M40.6 44.6 A8.6 8.6 0 0 1 46.4 41.8" fill="none" stroke="#fff" strokeWidth={0.7} opacity={0.85} />
      <GoldBand x={20.6} y={60.6} w={54.8} h={1.2} />
      {/* 门前金币堆 */}
      {[0, 1, 2, 3].map((i) => (
        <ellipse key={i} cx={62} cy={63.4 - i * 1.1} rx={3.6 - i * 0.3} ry={1} fill={u('gold')} {...thin} />
      ))}
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={34} cy={63.4 - i * 1.1} rx={2.8 - i * 0.3} ry={0.9} fill={u('gold')} {...thin} />
      ))}
    </g>
  );
}

function StarArchive({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  const stars = [
    [8, 26],
    [16, 18],
    [24, 24],
    [76, 16],
    [86, 24],
    [93, 14],
  ];
  return (
    <g>
      <Radiance seed={seed} cy={18} ring={14} />
      <g stroke={tone.roofHi} strokeWidth={0.35} opacity={0.7} fill="none">
        <path d="M8 26 L16 18 L24 24 M76 16 L86 24 L93 14" />
      </g>
      {stars.map(([x, y], i) => (
        <Sparkle key={i} x={x} y={y} r={1.1} />
      ))}
      <Isle cx={50} top={64} w={36} depth={12} seed={seed} />
      <Steps cx={50} y={64} w={54} n={2} step={1.2} inset={2} />
      <Block x={23} y={44} w={54} h={17.6} d={5} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 26.6 + i * 8.4;
        if (i === 3) return null;
        return (
          <g key={i}>
            <Win x={x} y={47.4} w={3.6} h={10} mullion />
            <path d={`M${x + 0.4} ${50.4} H${x + 3.2} M${x + 0.4} ${53} H${x + 3.2}`} stroke="#b07a3a" strokeWidth={0.5} />
          </g>
        );
      })}
      <Door x={46} y={61.6} w={8} h={11} lit />
      <GoldBand x={21.6} y={42.4} w={56.8} h={2} />
      {/* 穹顶（金肋） */}
      <Dome cx={50} y={42.4} r={17} ry={13.6} finial={false} />
      {[-0.6, -0.2, 0.2, 0.6].map((f) => (
        <path key={f} d={`M${50 + f * 6} ${29} Q${50 + f * 15} ${33} ${50 + f * 26} ${42.4}`} fill="none" stroke={u('gold')} strokeWidth={0.7} />
      ))}
      <line x1={50} y1={28.8} x2={50} y2={27} stroke={BRASS.base} strokeWidth={0.8} />
      {/* 浑天仪 */}
      <CoolGlow x={50} y={17} r={12} />
      <g transform="translate(50 17)">
        <circle r={9.6} fill="none" stroke={u('gold')} strokeWidth={1.3} />
        <ellipse rx={9.6} ry={3.2} fill="none" stroke={BRASS.light} strokeWidth={0.8} transform="rotate(-25)" />
        <ellipse rx={3.2} ry={9.6} fill="none" stroke={BRASS.light} strokeWidth={0.6} transform="rotate(-25)" />
        <ellipse rx={9.6} ry={5} fill="none" stroke={BRASS.base} strokeWidth={0.4} transform="rotate(35)" />
        <Sparkle x={0} y={0} r={4} fill="#fff6d8" />
        <circle cx={8.4} cy={-4.6} r={1.2} fill={tone.roofHi} />
      </g>
    </g>
  );
}

function StormBastion({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  return (
    <g>
      <Radiance seed={seed} cy={40} rays={0} ring={30} />
      {/* 雷云 */}
      <Cloud x={30} y={18} s={2} fill="#3a3060" />
      <Cloud x={70} y={14} s={2.2} fill="#433870" />
      <Cloud x={52} y={20} s={1.4} fill="#5a4c8a" />
      <path d="M16 12 Q26 6 34 8 M60 6 Q70 2 80 4" fill="none" stroke={MOONRIM} strokeWidth={0.5} opacity={0.6} />
      <g stroke="#b9a8e6" strokeWidth={0.4} opacity={0.5}>
        {[14, 20, 26, 74, 80, 86, 92].map((x) => (
          <line key={x} x1={x} y1={22} x2={x + 2} y2={32} />
        ))}
      </g>
      {/* 闪电击中避雷针 */}
      <CoolGlow x={50} y={22} r={14} />
      <path d="M58 16 L52 24 L55.4 24.4 L50.2 30.4" fill="none" stroke="#fff6c4" strokeWidth={1.3} strokeLinejoin="round" />
      <path d="M58 16 L52 24 L55.4 24.4 L50.2 30.4" fill="none" stroke={BRASS.base} strokeWidth={0.4} strokeLinejoin="round" />
      <path d="M26 20 L23 26 L26 26 L22 32" fill="none" stroke="#fff6c4" strokeWidth={0.7} strokeLinejoin="round" opacity={0.8} />
      <Isle cx={50} top={64} w={37} depth={12} seed={seed} />
      {/* 双侧塔 */}
      {[16, 72].map((x) => (
        <g key={x}>
          <Block x={x} y={38} w={12} h={26} d={0} fill={STONE.light} />
          <Crenel x={x - 0.6} y={38} w={13.2} n={3} h={2.6} fill={tone.roof} />
          <Win x={x + 4.8} y={44} w={2.4} h={4} />
          <Win x={x + 4.8} y={53} w={2.4} h={4} />
        </g>
      ))}
      {/* 中央塔 */}
      <Block x={40} y={30} w={20} h={34} d={4} fill={STONE.light} side={STONE.side} />
      <Crenel x={39.4} y={30} w={21.2} n={4} h={2.6} fill={tone.roof} />
      <line x1={50} y1={27.4} x2={50} y2={30.4} stroke={BRASS.light} strokeWidth={0.8} />
      <Glow x={50} y={30} r={6} />
      <path d="M44 38 H56 V43 Q56 48 50 50.4 Q44 48 44 43 Z" fill={tone.roof} stroke={u('gold')} strokeWidth={0.9} />
      <path d="M51.4 39.4 L48.4 44 L51 44 L48.8 48.4" fill="none" stroke={BRASS.light} strokeWidth={0.9} strokeLinejoin="round" />
      {/* 城墙 */}
      <Block x={28} y={48} w={12} h={16} d={0} fill={STONE.light} />
      <Block x={60} y={48} w={12} h={16} d={0} fill={STONE.light} />
      <Crenel x={28} y={48} w={12} n={3} h={2} fill={STONE.light} />
      <Crenel x={60} y={48} w={12} n={3} h={2} fill={STONE.light} />
      <path d="M45 64 V57 A5 5 0 0 1 55 57 V64 Z" fill="#2a1a3a" {...ln} />
      <path d="M47.5 53 V64 M50 52 V64 M52.5 53 V64 M45 58 H55 M45 61 H55" stroke={u('gold')} strokeWidth={0.45} />
      <Pennant x={22} y={28} len={7} wid={2} pole={7.4} />
      <Pennant x={78} y={28} len={7} wid={2} pole={7.4} />
    </g>
  );
}

function DriftDock({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  const ribs = [36, 42, 48, 54];
  return (
    <g>
      <Radiance seed={seed} cx={56} cy={34} />
      {/* 远去的小飞舟 */}
      <g transform="translate(86 11)">
        <ellipse rx={5.4} ry={2} fill={tone.roof} {...thin} />
        <path d="M-1 1.8 H3 L2.4 3.2 H-0.4 Z" fill={WOOD.base} />
        <path d="M0.6 -2 V-6.6 L4 -2.2 Z" fill="#f1e8d6" {...thin} />
      </g>
      <Isle cx={50} top={64} w={37} depth={12} seed={seed} />
      {/* 龙门架 */}
      {[22, 88].map((x) => (
        <g key={x}>
          <path d={`M${x - 2} 64 L${x - 1} 18 M${x + 2} 64 L${x + 1} 18`} stroke={WOOD.dark} strokeWidth={1.1} />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${x - 1.8} ${62 - i * 9} L${x + 1.8} ${53 - i * 9} M${x + 1.8} ${62 - i * 9} L${x - 1.8} ${53 - i * 9}`} stroke={WOOD.base} strokeWidth={0.5} />
          ))}
        </g>
      ))}
      <rect x={19} y={16} width={72} height={2.4} fill={u('gold')} {...ln} />
      <Lantern x={30} y={18.4} cord={1} s={0.8} />
      <Lantern x={76} y={18.4} cord={1} s={0.8} />
      {[40, 60].map((x) => (
        <line key={x} x1={x} y1={18.4} x2={x} y2={28.6} stroke={INKL} strokeWidth={0.35} />
      ))}
      {/* 船台 */}
      <rect x={30} y={56.6} width={48} height={1.8} fill={WOOD.base} {...thin} />
      {[34, 46, 58, 70].map((x) => (
        <path key={x} d={`M${x} 64 L${x + 1} 58.4 M${x + 4} 64 L${x + 3} 58.4`} stroke={WOOD.dark} strokeWidth={0.8} />
      ))}
      {/* 飞艇：左半骨架、右半已蒙皮 */}
      <path d="M30 41 Q32 29 54 29 L54 53 Q32 53 30 41 Z" fill={tone.roofSide} opacity={0.3} />
      <path d="M54 29 Q32 29 30 41 Q32 53 54 53" fill="none" stroke={u('gold')} strokeWidth={1.2} />
      {ribs.map((x) => {
        const t = (x - 30) / 24;
        const half = 12 * Math.sqrt(1 - (1 - t) ** 2);
        return <path key={x} d={`M${x} ${41 - half} Q${x + 3} 41 ${x} ${41 + half}`} fill="none" stroke={BRASS.base} strokeWidth={0.8} />;
      })}
      <path d="M30.4 41 H54 M31.6 35 H54 M31.6 47 H54" stroke={BRASS.light} strokeWidth={0.45} />
      <path d="M54 29 Q76 29 82 41 Q76 53 54 53 Z" fill={u('roof')} {...ln} />
      <path d="M54 53 Q76 53 82 41 Q76 47.4 56 48 Z" fill={tone.roofSide} opacity={0.55} />
      <path d="M56 31.4 Q70 31 77 36" fill="none" stroke={MOONRIM} strokeWidth={0.6} opacity={0.8} />
      <path d="M62 29.4 Q65 41 62 52.6 M70 30.6 Q73 41 70 51.4" fill="none" stroke={tone.roofSide} strokeWidth={0.4} />
      <path d="M54 29 V53" stroke={u('gold')} strokeWidth={1} />
      <circle cx={82.4} cy={41} r={0.9} fill={LIT} />
      {/* 吊装中的吊舱 */}
      <path d="M58 54.4 H72 Q72.4 57 70 57.4 H60 Q57.6 57 58 54.4 Z" fill={WOOD.base} {...thin} />
      {[60.4, 63.4, 66.4].map((x) => (
        <rect key={x} x={x} y={55.2} width={1.6} height={1.2} fill={LIT} />
      ))}
      {/* 焊花 */}
      <Glow x={54} y={44} r={5} />
      {[
        [52, 42],
        [56.6, 46],
        [51, 47],
      ].map(([x, y], i) => (
        <Sparkle key={i} x={x} y={y} r={1} fill="#fff1c0" />
      ))}
    </g>
  );
}

function EchoBell({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  return (
    <g>
      <Radiance seed={seed} cy={30} rays={0} ring={12} />
      {/* 声波环 */}
      <g fill="none" strokeLinecap="round">
        {[0, 1, 2, 3].map((i) => (
          <g key={i} opacity={0.85 - i * 0.18}>
            <path d={`M${36 - i * 6} ${18 - i * 2} Q${30 - i * 8} 30 ${36 - i * 6} ${42 + i * 2}`} stroke={i % 2 ? '#ffe7a0' : tone.roofHi} strokeWidth={0.9} />
            <path d={`M${64 + i * 6} ${18 - i * 2} Q${70 + i * 8} 30 ${64 + i * 6} ${42 + i * 2}`} stroke={i % 2 ? '#ffe7a0' : tone.roofHi} strokeWidth={0.9} />
          </g>
        ))}
      </g>
      <Isle cx={50} top={64} w={30} depth={12} seed={seed} />
      {/* 侧屋 */}
      <Block x={26} y={54} w={12} h={10} d={0} />
      <HipRoof x={26} y={54} w={12} h={4} d={0} />
      <Win x={30.6} y={57} w={2.4} h={3.4} />
      <Block x={62} y={54} w={12} h={10} d={3} />
      <HipRoof x={62} y={54} w={12} h={4} d={3} />
      <Win x={66.6} y={57} w={2.4} h={3.4} />
      {/* 塔身 */}
      <Block x={40} y={36} w={20} h={28} d={4} />
      <Win x={43.6} y={42} w={2.6} h={5} />
      <Win x={53.8} y={42} w={2.6} h={5} />
      <circle cx={50} cy={44} r={3} fill={LIT_HI} {...thin} />
      <path d="M50 44 V42 M50 44 L51.4 44.8" stroke={INKL} strokeWidth={0.4} />
      <Door x={46.6} y={64} w={6.8} h={10} lit />
      <GoldBand x={38.6} y={34.4} w={22.8} h={2} />
      {/* 钟室 */}
      <path d="M60 34.4 l4 -2 V14 l-4 2 Z" fill={tone.side} {...ln} />
      <rect x={40} y={16} width={20} height={18.4} fill={u('wall')} {...ln} />
      <path d="M42.6 34.4 V23 A7.4 7.4 0 0 1 57.4 23 V34.4 Z" fill="#1c1236" {...thin} />
      <Glow x={50} y={27} r={10} />
      <path d="M44.4 32 Q44.6 21 50 20.4 Q55.4 21 55.6 32 L57 33.6 H43 Z" fill={u('gold')} {...ln} />
      <path d="M45.4 29 Q50 28 54.6 29" fill="none" stroke={BRASS.dark} strokeWidth={0.6} />
      <path d="M46.4 23.6 Q47.4 21.6 49.4 21.2" fill="none" stroke="#fff" strokeWidth={0.6} opacity={0.8} />
      <circle cx={50} cy={34} r={1.3} fill={BRASS.dark} />
      <Spire cx={50} y={16} w={25} h={12} finial={false} />
      <line x1={50} y1={4} x2={50} y2={1.4} stroke={BRASS.base} strokeWidth={0.6} />
      <Sparkle x={50} y={1.6} r={1.6} fill={BRASS.light} />
    </g>
  );
}

function MirrorGarden({ seed }: { seed: number }) {
  const { u, id, tone } = useArt();
  const flowers = [
    [24, 62.6, '#f5a3c7'],
    [28, 64.4, tone.roofHi],
    [34, 65.6, '#fff1c0'],
    [66, 65.6, '#f5a3c7'],
    [72, 64.4, '#fff1c0'],
    [77, 62.6, tone.roofHi],
  ] as const;
  const tree = (x: number, y: number, r: number, c: string, key: string) => (
    <g key={key}>
      <rect x={x - 0.8} y={y - r - 2} width={1.6} height={r + 2} fill={WOOD.dark} />
      <circle cx={x} cy={y - r - 3} r={r} fill={c} {...thin} />
      <circle cx={x - r * 0.7} cy={y - r * 0.9 - 2} r={r * 0.55} fill={c} {...thin} />
      <circle cx={x + r * 0.75} cy={y - r * 0.8 - 2} r={r * 0.5} fill={c} {...thin} />
      <path d={`M${x + r * 0.2} ${y - r * 2 - 2.6} A${r} ${r} 0 0 1 ${x + r} ${y - r - 3} A${r} ${r} 0 0 1 ${x + r * 0.2} ${y - 3.4} Q${x + r * 0.7} ${y - r - 3} ${x + r * 0.2} ${y - r * 2 - 2.6} Z`} fill="#2a1744" opacity={0.3} />
      <circle cx={x - r * 0.4} cy={y - r * 1.5 - 3} r={r * 0.28} fill="#fff" opacity={0.25} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={x - r * 0.5 + i * r * 0.5} cy={y - r * (1.2 + (i % 2) * 0.5) - 3} r={0.55} fill="#f5a3c7" />
      ))}
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-pond`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d8c4ff" />
          <stop offset="0.5" stopColor="#7a5ad0" />
          <stop offset="1" stopColor="#2a1a5c" />
        </linearGradient>
      </defs>
      <Radiance seed={seed} cy={40} rays={0} ring={22} />
      {/* 月 */}
      <Glow x={76} y={12} r={10} o={0.4} />
      <path d="M74 5.6 A6.6 6.6 0 1 0 81.6 15.6 A5.2 5.2 0 1 1 74 5.6 Z" fill="#fff3c8" />
      <Isle cx={50} top={63} w={40} depth={12} seed={seed} />
      {/* 镜湖 */}
      <ellipse cx={50} cy={61.6} rx={31} ry={5.4} fill={u('gold')} {...ln} />
      <ellipse cx={50} cy={61.6} rx={29.6} ry={4.7} fill={`url(#${id}-pond)`} />
      <path d="M24 61 Q50 58 76 61" fill="none" stroke="#fff" strokeWidth={0.5} opacity={0.6} />
      {/* 月影与亭影 */}
      <path d="M68 63.6 A2.4 1.4 0 1 0 71.6 62.4 A1.8 1 0 1 1 68 63.6 Z" fill="#fff3c8" />
      <path d="M44 62.4 Q50 66 56 62.4" fill="none" stroke={u('gold')} strokeWidth={1} opacity={0.5} />
      <path d="M30 63 H36 M60 64.6 H64 M38 64.8 H42" stroke="#fff" strokeWidth={0.4} opacity={0.7} />
      {/* 垂柳 */}
      {tree(17, 60, 7, tone.roof, 'l')}
      {tree(84, 60, 6, '#7d4cc0', 'r')}
      {/* 湖心金亭 */}
      <g transform="translate(50 60.4) scale(1.45) translate(-50 -60.4)">
      <ellipse cx={50} cy={60.4} rx={8} ry={1.8} fill={STONE.light} {...thin} />
      <Glow x={50} y={52} r={12} />
      <path d="M43.4 60 V46 M56.6 60 V46" stroke={u('gold')} strokeWidth={1.3} />
      <path d="M46.8 60 V46.6 M53.2 60 V46.6" stroke={BRASS.dark} strokeWidth={0.7} />
      <path d="M43 54 H57" stroke={BRASS.base} strokeWidth={0.5} />
      <Lantern x={50} y={45.4} cord={2.2} s={1} />
      <Dome cx={50} y={46} r={9} ry={8} fill={u('gold')} finial={false} />
      <Sparkle x={50} y={36.4} r={2} fill="#fff6d8" />
      </g>
      {/* 金桥 */}
      <path d="M61 61 Q67 57.6 74 61.4" fill="none" stroke={u('gold')} strokeWidth={1.2} />
      {/* 花 */}
      {flowers.map(([x, y, c], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={1.2} fill={c} {...thin} />
          <circle cx={x} cy={y} r={0.4} fill={LIT} />
        </g>
      ))}
      {/* 萤火 */}
      {[
        [32, 50],
        [66, 46],
        [38, 40],
        [72, 54],
        [28, 44],
      ].map(([x, y], i) => (
        <g key={i}>
          <Glow x={x} y={y} r={2} o={0.8} />
          <circle cx={x} cy={y} r={0.4} fill="#fff6c4" />
        </g>
      ))}
    </g>
  );
}

function WindForge({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  const sparks = [
    [78, 50],
    [82, 46],
    [86, 52],
    [74, 44],
    [70, 36],
    [76, 30],
  ];
  return (
    <g>
      <Radiance seed={seed} cx={34} cy={22} rays={14} ring={20} />
      <Isle cx={50} top={64} w={36} depth={12} seed={seed} />
      {/* 风车塔 */}
      <path d="M24 64 L27.6 30 L38.4 30 L42 64 Z" fill={u('wall')} {...ln} />
      <path d="M35.4 30 L38.4 30 L42 64 L37.6 64 Z" fill={tone.side} opacity={0.8} />
      <Win x={31.6} y={38} w={2.6} h={4} />
      <Win x={31.4} y={50} w={3} h={4.4} />
      <path d="M26 30 L33 22 L40 30 Z" fill={u('roof')} {...ln} />
      {/* 风叶 */}
      <g transform="translate(33 26) rotate(20)">
        {[0, 90, 180, 270].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <rect x={-0.6} y={-21} width={1.2} height={21} fill={WOOD.dark} />
            <path d="M0.6 -20 L7.4 -19 L6.4 -5 L0.6 -4 Z" fill={tone.roofHi} stroke={u('gold')} strokeWidth={0.6} />
            <path d="M0.6 -15.4 L7 -15 M0.6 -10.6 L6.7 -10.2" stroke={BRASS.base} strokeWidth={0.35} />
          </g>
        ))}
        <circle r={2.4} fill={u('gold')} {...thin} />
      </g>
      {/* 风箱管 */}
      <path d="M42 50 Q46 46 50 48" fill="none" stroke={BRASS.dark} strokeWidth={1.8} />
      <path d="M42 50 Q46 46 50 48" fill="none" stroke={BRASS.base} strokeWidth={0.8} />
      {/* 熔炉 */}
      <Block x={46} y={46} w={24} h={18} d={4} />
      <HipRoof x={46} y={46} w={24} h={5} d={4} />
      <rect x={62} y={28} width={5} height={13} fill={tone.roofSide} {...ln} />
      <GoldBand x={61.4} y={27} w={6.2} h={1.4} />
      <Glow x={64.5} y={22} r={8} />
      <path d="M64.5 27 Q60 21 64 14 Q64.6 20 68 18 Q70.6 23 64.5 27 Z" fill="#ff9a3c" />
      <path d="M64.5 26 Q62.6 22.4 64.6 19 Q65.4 22 67 22.6 Q67 25 64.5 26 Z" fill="#ffe27a" />
      <Glow x={57} y={58} r={12} />
      <path d="M51 64 V56 A6 6 0 0 1 63 56 V64 Z" fill="#2a1408" {...ln} />
      <path d="M52.6 64 V57.4 A4.4 4.4 0 0 1 61.4 57.4 V64 Z" fill="#ff8a2a" />
      <path d="M54.4 64 Q57 56.6 59.6 64 Z" fill="#ffe27a" />
      {/* 铁砧 */}
      <path d="M72 58 L82 58 L80 60 L78 60 L78 62 L80 64 L74 64 L76 62 L76 60 L73 60 Z" fill={IRON.base} {...thin} />
      {sparks.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 2 ? 0.5 : 0.75} fill={i % 2 ? '#ffe27a' : '#ffb347'} />
      ))}
      <Sparkle x={80} y={40} r={1.2} fill="#ffe27a" />
    </g>
  );
}

function TideObservatory({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  return (
    <g>
      <Radiance seed={seed} cx={76} cy={16} rays={0} ring={13} />
      {/* 大月 */}
      <Glow x={76} y={16} r={14} o={0.4} />
      <circle cx={76} cy={16} r={9.6} fill="#f3ecff" />
      <circle cx={71} cy={13} r={8.8} fill="#1a0f3a" />
      {/* 潮汐云环 */}
      <g fill="none" stroke="#e6dcff" strokeLinecap="round">
        <path d="M6 40 q6 -4 12 0 t12 0 t12 0" strokeWidth={0.9} opacity={0.5} />
        <path d="M62 46 q6 -4 12 0 t12 0 t12 0" strokeWidth={0.9} opacity={0.5} />
        <path d="M4 52 q5 -3 10 0 t10 0" strokeWidth={0.7} opacity={0.4} />
      </g>
      <Isle cx={50} top={64} w={35} depth={12} seed={seed} />
      {/* 潮位塔 */}
      <Block x={64} y={40} w={10} h={24} d={3} />
      <Spire cx={69} y={40} w={13} h={8} finial={false} />
      {[44, 48, 52, 56].map((y, i) => (
        <path key={y} d={`M65.2 ${y} H${i % 2 ? 68 : 70}`} stroke={INKL} strokeWidth={0.4} />
      ))}
      <path d="M65 52.4 q1.2 -1.2 2.4 0 t2.4 0 t2.4 0 V58 H65 Z" fill={tone.roofHi} opacity={0.85} />
      {/* 天文台主体 */}
      <Block x={30} y={44} w={30} h={20} d={5} />
      <Win x={33.4} y={48} w={2.8} h={5} />
      <Win x={53.6} y={48} w={2.8} h={5} />
      <Door x={42} y={64} w={6} h={9} lit />
      <GoldBand x={28.6} y={42.4} w={32.8} h={1.8} />
      <Dome cx={45} y={42.4} r={14} ry={12} fill={STONE.light} finial={false} />
      {/* 开缝与望远镜 */}
      <path d="M43 42.4 L43.4 30.6 Q45 30.2 46.6 30.6 L47 42.4 Z" fill="#14092e" />
      <g transform="translate(45 36) rotate(-38)">
        <rect x={-2} y={-2} width={24} height={4} fill={u('gold')} {...ln} />
        <rect x={20} y={-2.8} width={4} height={5.6} rx={0.6} fill={BRASS.base} {...ln} />
        <rect x={8} y={-2.3} width={1.4} height={4.6} fill={BRASS.dark} />
      </g>
      <path d="M33 41 Q35 33 42 31" fill="none" stroke={MOONRIM} strokeWidth={0.6} opacity={0.8} />
      <circle cx={34} cy={58} r={2.6} fill="#1c1236" stroke={u('gold')} strokeWidth={0.6} />
      <path d="M32 58 q1 -1 2 0 t2 0" fill="none" stroke={tone.roofHi} strokeWidth={0.5} />
      <Sparkle x={24} y={22} r={1.3} />
    </g>
  );
}

function GildedGate({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  return (
    <g>
      <Radiance seed={seed} cy={42} rays={24} ring={24} />
      <g opacity={0.3}>
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M50 44 L48.6 6 L51.4 6 Z" fill="#ffe7a0" transform={`rotate(${i * 30 - 165} 50 44)`} />
        ))}
      </g>
      <Isle cx={50} top={64} w={37} depth={12} seed={seed} />
      <Steps cx={50} y={64} w={52} n={3} step={1.4} inset={3} fill={u('gold')} />
      {/* 门内光 */}
      <Glow x={50} y={46} r={22} o={0.8} />
      <path d="M38 60 V40 A12 12 0 0 1 62 40 V60 Z" fill={tone.roofHi} />
      <path d="M40.6 60 V41 A9.4 9.4 0 0 1 59.4 41 V60 Z" fill="#fff6e0" opacity={0.85} />
      <CoolGlow x={50} y={48} r={10} />
      <Sparkle x={50} y={47} r={5} fill="#ffffff" />
      {/* 门柱与拱 */}
      {[29, 63].map((x) => (
        <g key={x}>
          <rect x={x} y={32} width={8} height={28} fill={u('gold')} {...ln} />
          <path d={`M${x + 2} ${34} V${58} M${x + 4} 34 V58 M${x + 6} 34 V58`} stroke={BRASS.dark} strokeWidth={0.35} />
          <rect x={x - 1} y={57.6} width={10} height={2.4} fill={u('gold')} {...thin} />
          <rect x={x - 1} y={31} width={10} height={2} fill={u('gold')} {...thin} />
        </g>
      ))}
      <path d="M27 34 A23 23 0 0 1 73 34 L63 34 A13 13 0 0 0 37 34 Z" fill={u('gold')} {...ln} />
      <path d="M31 31 A19 19 0 0 1 69 31" fill="none" stroke={BRASS.dark} strokeWidth={0.5} />
      {[-60, -30, 0, 30, 60].map((a) => (
        <circle key={a} cx={50 + Math.sin((a * Math.PI) / 180) * 18} cy={34 - Math.cos((a * Math.PI) / 180) * 18} r={1} fill={tone.roof} {...thin} />
      ))}
      <path d="M50 9 L54.6 14.4 L50 20.6 L45.4 14.4 Z" fill={tone.roof} stroke={u('gold')} strokeWidth={0.9} />
      <path d="M50 9 L45.4 14.4 L50 15 Z" fill="#fff" opacity={0.5} />
      {/* 方尖碑 */}
      {[18, 82].map((x) => (
        <g key={x}>
          <path d={`M${x - 2.4} 64 L${x - 1.6} 44 L${x} 40.6 L${x + 1.6} 44 L${x + 2.4} 64 Z`} fill={tone.roofSide} {...ln} />
          <path d={`M${x} 40.6 L${x + 1.6} 44 L${x + 2.4} 64 L${x} 64 Z`} fill="#2a1744" opacity={0.4} />
          <Glow x={x} y={40} r={3.6} />
          <circle cx={x} cy={40} r={0.9} fill={LIT_HI} />
        </g>
      ))}
    </g>
  );
}

function WandererInn({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  return (
    <g>
      <Radiance seed={seed} rays={0} ring={28} />
      {/* 系留气球 */}
      <Rope x1={82} y1={34} x2={72} y2={62} sag={1} w={0.35} />
      <Rope x1={14} y1={30} x2={22} y2={62} sag={1} w={0.35} />
      <ellipse cx={82} cy={24} rx={6.6} ry={8} fill={u('roof')} {...ln} />
      <path d="M82 16 Q78 24 82 32 Q86 24 82 16" fill="none" stroke={tone.roofHi} strokeWidth={0.5} />
      <rect x={80} y={33} width={4} height={2.4} fill={WOOD.base} {...thin} />
      <ellipse cx={14} cy={22} rx={4.8} ry={5.8} fill="#e8a52a" {...ln} />
      <path d="M14 16.2 Q11 22 14 27.8 Q17 22 14 16.2" fill="none" stroke="#fcd77c" strokeWidth={0.4} />
      <rect x={12.6} y={28.6} width={2.8} height={1.8} fill={WOOD.base} {...thin} />
      <Isle cx={50} top={64} w={36} depth={12} seed={seed} />
      {/* 烟囱与烟 */}
      <rect x={30} y={22} width={4.6} height={14} fill={STONE.dark} {...ln} />
      <Cloud x={36} y={18} s={0.8} o={0.5} />
      {/* 主屋（木构） */}
      <Block x={24} y={42} w={42} h={22} d={5} />
      <path d="M24 53 H66 M34 42 V64 M56 42 V64 M24 42 L34 53 M66 42 L56 53" stroke={WOOD.base} strokeWidth={0.9} />
      <path d="M20 42 L45 24 L70 42 Z" fill={u('roof')} {...ln} />
      <path d="M45 24 l5 -2.5 L75 39.5 L70 42 Z" fill={tone.roofSide} {...ln} />
      <path d="M21.6 41 L45 24.6" stroke={MOONRIM} strokeWidth={0.5} opacity={0.7} />
      <path d="M21 42.6 H69" stroke={u('gold')} strokeWidth={0.9} />
      <Win x={41.6} y={32} w={6.8} h={5.4} arch={false} mullion />
      <Win x={26.6} y={45} w={4.6} h={5} arch={false} mullion />
      <Win x={58.8} y={45} w={4.6} h={5} arch={false} mullion />
      <Win x={26.6} y={56} w={4.6} h={5} arch={false} mullion />
      <Win x={58.8} y={56} w={4.6} h={5} arch={false} mullion />
      <Door x={41} y={64} w={8} h={11} lit />
      {/* 招牌 */}
      <line x1={66} y1={48} x2={76} y2={48} stroke={WOOD.dark} strokeWidth={0.9} />
      <path d="M69 48 V50 M75 48 V50" stroke={BRASS.dark} strokeWidth={0.35} />
      <rect x={67.6} y={50} width={8.8} height={6} rx={1} fill={u('gold')} {...thin} />
      <path d="M70 54.6 V52 Q72 50.8 74 52 V54.6 Z" fill={tone.roofSide} />
      {/* 灯串 */}
      <path d="M18 54 Q22 57 26 54" fill="none" stroke={INKL} strokeWidth={0.3} />
      <Lantern x={20} y={54.6} cord={0.6} s={0.7} />
      <LampLine />
      {/* 行囊 */}
      <rect x={52} y={61} width={4} height={3} rx={0.8} fill={WOOD.light} {...thin} />
      <rect x={56.6} y={62} width={3} height={2} rx={0.6} fill={tone.roof} {...thin} />
      <Pennant x={45} y={17} len={7} wid={2} pole={7} />
    </g>
  );
}

function LampLine() {
  return (
    <g>
      <path d="M70 42.6 Q78 46 86 44" fill="none" stroke={INKL} strokeWidth={0.3} />
      {[74, 78.6, 83].map((x) => (
        <g key={x}>
          <Glow x={x} y={45.6} r={2.4} o={0.7} />
          <ellipse cx={x} cy={45.4} rx={0.8} ry={1} fill={LIT} {...thin} />
        </g>
      ))}
    </g>
  );
}

function SunkenVault({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  const bolts: ReactNode[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    bolts.push(<circle key={i} cx={50 + Math.cos(a) * 16.4} cy={48 + Math.sin(a) * 16.4} r={0.75} fill={BRASS.light} {...thin} />);
  }
  return (
    <g>
      <Radiance seed={seed} cy={46} ring={24} />
      {/* 远处没入云海的残柱 */}
      {[12, 20, 84].map((x, i) => (
        <g key={x}>
          <rect x={x} y={44 + i * 4} width={3.4} height={30} fill={STONE.dark} {...thin} />
          <rect x={x - 0.6} y={43 + i * 4} width={4.6} height={1.4} fill={STONE.base} {...thin} />
        </g>
      ))}
      {/* 岩面 */}
      <path d="M22 76 L25 44 Q50 32 75 44 L78 76 Z" fill={u('rock')} stroke={INKL} strokeWidth={0.6} />
      <path d="M58 37 Q70 39 75 44 L78 76 L62 76 Z" fill="#1e1a34" opacity={0.45} />
      <path d="M25.6 44.4 Q38 38 50 37" fill="none" stroke={MOONRIM} strokeWidth={0.5} opacity={0.6} />
      {/* 金库圆门 */}
      <Glow x={50} y={48} r={22} o={0.55} />
      <circle cx={50} cy={48} r={18} fill={BRASS.dark} {...ln} />
      <circle cx={50} cy={48} r={15} fill={u('gold')} {...ln} />
      {bolts}
      <circle cx={50} cy={48} r={11} fill="none" stroke={BRASS.dark} strokeWidth={0.6} />
      <g stroke={BRASS.dark} strokeWidth={1.6} strokeLinecap="round">
        <line x1={50} y1={39} x2={50} y2={57} />
        <line x1={41} y1={48} x2={59} y2={48} />
        <line x1={43.6} y1={41.6} x2={56.4} y2={54.4} />
        <line x1={56.4} y1={41.6} x2={43.6} y2={54.4} />
      </g>
      <circle cx={50} cy={48} r={3.6} fill={tone.roof} stroke={BRASS.light} strokeWidth={0.8} />
      <Sparkle x={50} y={48} r={2} fill="#fff" />
      <path d="M38 40 A15 15 0 0 1 46 34" fill="none" stroke="#fff" strokeWidth={0.8} opacity={0.7} />
      {/* 铁链 */}
      <path d="M25 40 Q30 50 35.6 44" fill="none" stroke={IRON.light} strokeWidth={1} strokeDasharray="1.6 0.8" />
      <path d="M75 40 Q70 50 64.4 44" fill="none" stroke={IRON.light} strokeWidth={1} strokeDasharray="1.6 0.8" />
      <Anchor x={80} y={30} s={0.5} stroke={IRON.light} />
      {/* 云海淹没 */}
      <path d="M-2 60 q6 -5 12 0 q6 -6 13 0 q6 -4 12 0 q7 -6 14 0 q6 -5 12 0 q6 -4 12 0 q7 -5 13 0 q6 -4 12 0 L102 82 L-2 82 Z" fill={u('cloud')} opacity={0.92} />
      <path d="M-2 68 q7 -4 14 0 q7 -5 14 0 q7 -4 14 0 q7 -5 14 0 q7 -4 14 0 q7 -5 14 0 q7 -4 16 0 L102 82 L-2 82 Z" fill="#eef2fc" opacity={0.85} />
      {/* 云中闪光的金币 */}
      {[
        [30, 63],
        [64, 65],
        [74, 61],
        [44, 70],
      ].map(([x, y], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={1.8} ry={0.9} fill={u('gold')} {...thin} />
          <Sparkle x={x + 1} y={y - 1} r={1.2} />
        </g>
      ))}
    </g>
  );
}

const DRAW: Record<MarvelId, (seed: number) => ReactNode> = {
  sky_lighthouse: (s) => <SkyLighthouse seed={s} />,
  cloud_mint: (s) => <CloudMint seed={s} />,
  star_archive: (s) => <StarArchive seed={s} />,
  storm_bastion: (s) => <StormBastion seed={s} />,
  drift_dock: (s) => <DriftDock seed={s} />,
  echo_bell: (s) => <EchoBell seed={s} />,
  mirror_garden: (s) => <MirrorGarden seed={s} />,
  wind_forge: (s) => <WindForge seed={s} />,
  tide_observatory: (s) => <TideObservatory seed={s} />,
  gilded_gate: (s) => <GildedGate seed={s} />,
  wanderer_inn: (s) => <WandererInn seed={s} />,
  sunken_vault: (s) => <SunkenVault seed={s} />,
};

/** 奇观插画。 */
export function MarvelArt({ id, size = 120, bare = false, className, title }: MarvelArtProps) {
  const sid = useSvgId(`mv-${id}`);
  const seed = hashString(id);
  return (
    <ArtFrame id={sid} suit="marvel" seed={seed} size={size} bare={bare} className={className} label={title ?? MARVEL_NAMES[id]}>
      {DRAW[id](seed)}
    </ArtFrame>
  );
}

