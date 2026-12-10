// 8 个角色的卡面插画：半身像 + 背景场景 + 道具。variant="badge" 为圆形徽章，"card" 为竖幅卡面。
import type { ReactNode } from 'react';
import type { RoleId } from '../engine/types';
import { BRASS, FOG, GOLD, INK, MIST, NUM_FONT, SERIF_FONT, SUIT_COLORS, seededRandom, useSvgId, type SizeProp } from './palette';

export type RolePortraitVariant = 'badge' | 'card';

export interface RolePortraitProps {
  role: RoleId;
  /** badge：直径；card：宽度（高 = 宽 × 1.4）。 */
  size?: SizeProp;
  /** 被雾封：去饱和并叠加紫雾。 */
  silenced?: boolean;
  className?: string;
  title?: string;
  /** badge（默认）为圆形徽章，card 为竖幅卡面插画。 */
  variant?: RolePortraitVariant;
  /** card 变体是否绘制名称牌与钟序宝石，默认 true。 */
  showLabel?: boolean;
  /** 雾封雾气流动动画，默认 true（reduced-motion 时自动停止）。 */
  animated?: boolean;
}

interface RoleMeta {
  name: string;
  nameEn: string;
  bg: string;
  bgLight: string;
  /** 钟序。 */
  order: number;
  /** 主题强调色。 */
  accent: string;
  /** 轮廓光颜色。 */
  rim: string;
}

export const ROLE_ART_META: Record<RoleId, RoleMeta> = {
  mistwalker: { name: '雾行者', nameEn: 'Mistwalker', bg: '#2e2c5a', bgLight: '#7672b8', order: 1, accent: '#8fe3ff', rim: '#bfe8ff' },
  broker: { name: '掮客', nameEn: 'Broker', bg: '#4a1d38', bgLight: '#a8487a', order: 2, accent: '#e05a9a', rim: '#ffc6a0' },
  cartographer: { name: '织图师', nameEn: 'Cartographer', bg: '#163f56', bgLight: '#3f9cc4', order: 3, accent: '#5ec6e8', rim: '#bff0ff' },
  harbormaster: { name: '港督', nameEn: 'Harbormaster', bg: '#5e3c0a', bgLight: SUIT_COLORS.trade.base, order: 4, accent: SUIT_COLORS.trade.base, rim: '#ffe3a0' },
  oracle: { name: '风祭司', nameEn: 'Oracle', bg: '#0d4a40', bgLight: SUIT_COLORS.shrine.base, order: 5, accent: SUIT_COLORS.shrine.base, rim: '#c8fff0' },
  scholar: { name: '学者', nameEn: 'Scholar', bg: '#1a2266', bgLight: SUIT_COLORS.academy.base, order: 6, accent: SUIT_COLORS.academy.light, rim: '#d4dcff' },
  engineer: { name: '营造师', nameEn: 'Engineer', bg: '#53260e', bgLight: '#d07a36', order: 7, accent: '#f08a3a', rim: '#ffd08a' },
  warden: { name: '守望官', nameEn: 'Warden', bg: '#4f0f0c', bgLight: SUIT_COLORS.guard.base, order: 8, accent: SUIT_COLORS.guard.base, rim: '#ffb08a' },
};

const FACE_INK = '#2a1508';
const SKIN = { light: '#f0cfae', mid: '#d39b6c', tan: '#b97c4e', deep: '#7c4a2d' };

// ---------- 通用部件（人物坐标系 100×100，头部中心约 50,46） ----------

/** 布料：底色 + 统一光照渐变覆盖。 */
function Cloth({ id, d, fill, stroke = '#120a14', sw = 0.6 }: { id: string; d: string; fill: string; stroke?: string; sw?: number }) {
  return (
    <g>
      <path d={d} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      <path d={d} fill={`url(#${id}-cs)`} />
    </g>
  );
}

/** 褶皱线（暗）。 */
function Folds({ d, color = '#000', o = 0.28, w = 0.7 }: { d: string; color?: string; o?: number; w?: number }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
}

/** 头：脸型 + 耳 + 光照 + 腮红。 */
function Head({ id, skin, cx = 50, cy = 46, rx = 12.4, ry = 15, chin = 0.5, ears = true, blush = '#e07a6a' }: { id: string; skin: string; cx?: number; cy?: number; rx?: number; ry?: number; chin?: number; ears?: boolean; blush?: string | null }) {
  const d = `M${cx - rx} ${cy - 2} C${cx - rx} ${cy - ry - 1.5} ${cx + rx} ${cy - ry - 1.5} ${cx + rx} ${cy - 2} C${cx + rx} ${cy + ry * 0.55} ${cx + rx * chin} ${cy + ry} ${cx} ${cy + ry} C${cx - rx * chin} ${cy + ry} ${cx - rx} ${cy + ry * 0.55} ${cx - rx} ${cy - 2} Z`;
  return (
    <g>
      {ears && (
        <g>
          <ellipse cx={cx - rx + 0.3} cy={cy + 1} rx={2.4} ry={3.6} fill={skin} stroke={FACE_INK} strokeWidth={0.4} strokeOpacity={0.5} />
          <ellipse cx={cx + rx - 0.3} cy={cy + 1} rx={2.4} ry={3.6} fill={skin} stroke={FACE_INK} strokeWidth={0.4} strokeOpacity={0.5} />
          <path d={`M${cx - rx - 0.6} ${cy - 0.6} q-0.8 1.6 0.4 3`} fill="none" stroke={FACE_INK} strokeWidth={0.4} opacity={0.4} />
          <ellipse cx={cx + rx - 0.3} cy={cy + 1} rx={2.4} ry={3.6} fill="#2a0e10" opacity={0.25} />
        </g>
      )}
      <path d={d} fill={skin} stroke={FACE_INK} strokeWidth={0.5} strokeOpacity={0.55} />
      <path d={d} fill={`url(#${id}-fs)`} />
      {blush && (
        <g fill={blush} opacity={0.22}>
          <ellipse cx={cx - rx * 0.55} cy={cy + 5} rx={3} ry={1.8} />
          <ellipse cx={cx + rx * 0.55} cy={cy + 5} rx={3} ry={1.8} />
        </g>
      )}
    </g>
  );
}

/** 颈部与下巴投影。 */
function Neck({ skin, cx = 50, top = 56, bottom = 72, w = 6.4 }: { skin: string; cx?: number; top?: number; bottom?: number; w?: number }) {
  return (
    <g>
      <path d={`M${cx - w} ${top} L${cx - w} ${bottom} Q${cx} ${bottom + 4} ${cx + w} ${bottom} L${cx + w} ${top} Z`} fill={skin} />
      <path d={`M${cx - w} ${top} L${cx + w} ${top} L${cx + w} ${top + 5} Q${cx} ${top + 8} ${cx - w} ${top + 4} Z`} fill="#2a0e10" opacity={0.3} />
    </g>
  );
}

interface EyeOpts {
  id: string;
  y: number;
  dx?: number;
  cx?: number;
  iris?: string;
  ink?: string;
  skin?: string;
  /** 眼睑下垂 0–1。 */
  lid?: number;
  look?: number;
  w?: number;
  h?: number;
}

/** 杏仁眼：眼白、虹膜渐变、瞳孔、高光、上睑线。 */
function Eyes({ id, y, dx = 5.2, cx = 50, iris = '#5a3a1a', ink = FACE_INK, skin = SKIN.mid, lid = 0, look = 0, w = 2.9, h = 1.8 }: EyeOpts) {
  const one = (x: number, side: 1 | -1, k: string) => {
    const d = `M${x - w} ${y + 0.2} Q${x - w * 0.2} ${y - h * 1.3} ${x + w} ${y - 0.1} Q${x + w * 0.1} ${y + h * 0.95} ${x - w} ${y + 0.2} Z`;
    return (
      <g key={k} transform={side === -1 ? `translate(${2 * x} 0) scale(-1 1)` : undefined}>
        <clipPath id={`${id}-eye${k}`}>
          <path d={d} />
        </clipPath>
        <path d={d} fill="#f7efe2" />
        <g clipPath={`url(#${id}-eye${k})`}>
          <circle cx={x + look * side} cy={y - 0.1} r={h * 0.95} fill={`url(#${id}-iris)`} />
          <circle cx={x + look * side} cy={y - 0.1} r={h * 0.95} fill="none" stroke={iris} strokeWidth={0.4} />
          <circle cx={x + look * side} cy={y - 0.1} r={h * 0.45} fill="#0a0604" />
          <path d={`M${x - w} ${y - h * 1.4} L${x + w} ${y - h * 1.4} L${x + w} ${y - h * 1.3 + lid * h * 2.2} L${x - w} ${y - h * 1.3 + lid * h * 2.2} Z`} fill={skin} opacity={lid > 0 ? 1 : 0} />
          <path d={`M${x - w} ${y - h * 0.9} Q${x} ${y - h * 1.6} ${x + w} ${y - h * 0.6}`} fill="none" stroke="#000" strokeWidth={1} opacity={0.18} />
        </g>
        <circle cx={x + look * side - h * 0.35 * side} cy={y - h * 0.45} r={0.45} fill="#fff" />
        <path d={`M${x - w - 0.3} ${y + 0.3} Q${x - w * 0.2} ${y - h * 1.35 + lid * h * 2} ${x + w + 0.2} ${y - 0.2 + lid * 0.4}`} fill="none" stroke={ink} strokeWidth={0.95} strokeLinecap="round" />
        <path d={`M${x - w * 0.6} ${y + h * 0.85} Q${x} ${y + h * 1.05} ${x + w * 0.7} ${y + h * 0.6}`} fill="none" stroke={ink} strokeWidth={0.35} opacity={0.5} />
      </g>
    );
  };
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-iris`} cx="50%" cy="60%" r="55%">
          <stop offset="0" stopColor="#fff6d8" stopOpacity={0.6} />
          <stop offset="0.35" stopColor={iris} />
          <stop offset="1" stopColor="#0a0604" />
        </radialGradient>
      </defs>
      {one(cx - dx, -1, 'l')}
      {one(cx + dx, 1, 'r')}
    </g>
  );
}

function Brows({ y, dx = 5.2, cx = 50, tilt = 0, color = FACE_INK, w = 1.3, len = 3 }: { y: number; dx?: number; cx?: number; tilt?: number; color?: string; w?: number; len?: number }) {
  return (
    <g fill="none" stroke={color} strokeWidth={w} strokeLinecap="round">
      <path d={`M${cx - dx - len} ${y + tilt * 0.4} Q${cx - dx} ${y - 1.2 - tilt * 0.2} ${cx - dx + len * 0.9} ${y + tilt}`} />
      <path d={`M${cx + dx + len} ${y + tilt * 0.4} Q${cx + dx} ${y - 1.2 - tilt * 0.2} ${cx + dx - len * 0.9} ${y + tilt}`} />
    </g>
  );
}

function Nose({ y, cx = 50, len = 5 }: { y: number; cx?: number; len?: number; skin?: string }) {
  return (
    <g>
      <path d={`M${cx + 0.4} ${y} Q${cx + 1.8} ${y + len * 0.6} ${cx + 1.6} ${y + len} Q${cx} ${y + len + 1} ${cx - 1.6} ${y + len - 0.2}`} fill="none" stroke="#5a2a14" strokeWidth={0.6} strokeLinecap="round" opacity={0.65} />
      <path d={`M${cx - 0.6} ${y + 0.6} L${cx - 0.6} ${y + len - 1}`} stroke="#fff" strokeWidth={0.6} opacity={0.25} strokeLinecap="round" />
    </g>
  );
}

function Star({ x, y, r, fill = GOLD.light, opacity = 1 }: { x: number; y: number; r: number; fill?: string; opacity?: number }) {
  const d = `M${x} ${y - r} L${x + r * 0.26} ${y - r * 0.26} L${x + r} ${y} L${x + r * 0.26} ${y + r * 0.26} L${x} ${y + r} L${x - r * 0.26} ${y + r * 0.26} L${x - r} ${y} L${x - r * 0.26} ${y - r * 0.26} Z`;
  return <path d={d} fill={fill} opacity={opacity} />;
}

function Glow({ id, x, y, r, color, o = 1 }: { id: string; x: number; y: number; r: number; color: string; o?: number }) {
  const gid = `${id}-glow-${color.replace('#', '')}`;
  return (
    <g>
      <radialGradient id={gid}>
        <stop offset="0" stopColor={color} stopOpacity={0.9} />
        <stop offset="0.3" stopColor={color} stopOpacity={0.35} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </radialGradient>
      <circle cx={x} cy={y} r={r} fill={`url(#${gid})`} opacity={o} />
    </g>
  );
}

// ---------- 场景（卡面坐标 100×140） ----------

function SkyGrad({ id, stops }: { id: string; stops: [number, string][] }) {
  return (
    <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
      {stops.map(([o, c]) => (
        <stop key={o} offset={o} stopColor={c} />
      ))}
    </linearGradient>
  );
}

function StarField({ seed, n, y0 = 0, y1 = 80, color = '#f6f0dc' }: { seed: number; n: number; y0?: number; y1?: number; color?: string }) {
  const rnd = seededRandom(seed);
  return (
    <g fill={color}>
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={rnd() * 100} cy={y0 + rnd() * (y1 - y0)} r={0.25 + rnd() * 0.55} opacity={0.35 + rnd() * 0.6} />
      ))}
    </g>
  );
}

function FogBank({ y, color, o, seed }: { y: number; color: string; o: number; seed: number }) {
  const rnd = seededRandom(seed);
  return (
    <g fill={color} opacity={o}>
      {Array.from({ length: 6 }, (_, i) => (
        <ellipse key={i} cx={i * 20 - 4 + rnd() * 8} cy={y + rnd() * 4} rx={16 + rnd() * 8} ry={4 + rnd() * 3} />
      ))}
      <rect x={-5} y={y + 2} width={110} height={60} />
    </g>
  );
}

const SCENES: Record<RoleId, (id: string) => ReactNode> = {
  // 雾港夜：月、桅杆与索具剪影、雾中街灯
  mistwalker: (id) => (
    <g>
      <SkyGrad id={id} stops={[[0, '#0a0b24'], [0.45, '#2a2860'], [0.75, '#4a4890'], [1, '#6a6aa8']]} />
      <rect width={100} height={140} fill={`url(#${id}-sky)`} />
      <StarField seed={11} n={26} y1={60} />
      <Glow id={id} x={66} y={34} r={30} color="#cfe6ff" o={0.45} />
      <circle cx={66} cy={34} r={10} fill="#e8f0ff" opacity={0.9} />
      <circle cx={70} cy={31} r={9} fill="#2a2860" opacity={0.85} />
      <g fill="#14142e" opacity={0.85}>
        <rect x={10} y={30} width={1.4} height={70} />
        <rect x={6} y={44} width={10} height={1} />
        <rect x={86} y={22} width={1.6} height={80} />
        <rect x={80} y={38} width={14} height={1.1} />
        <path d="M11 32 L30 70 M87 24 L64 74 M87 40 L98 70" stroke="#14142e" strokeWidth={0.4} />
      </g>
      <FogBank y={78} color="#8a88c4" o={0.35} seed={3} />
      {[[18, 82], [80, 86], [34, 92]].map(([x, y], i) => (
        <g key={i}>
          <Glow id={id} x={x} y={y} r={9} color="#ffd987" o={0.7} />
          <circle cx={x} cy={y} r={1.1} fill="#fff2c4" />
        </g>
      ))}
      <FogBank y={98} color="#b9c4e6" o={0.3} seed={4} />
    </g>
  ),
  // 夜市：条纹遮篷、灯笼串、货箱与钱袋
  broker: (id) => (
    <g>
      <SkyGrad id={id} stops={[[0, '#1a0a1e'], [0.5, '#4a1d38'], [1, '#7a2e52']]} />
      <rect width={100} height={140} fill={`url(#${id}-sky)`} />
      <Glow id={id} x={50} y={60} r={50} color="#ff9a5a" o={0.3} />
      {/* 遮篷 */}
      <path d="M-4 14 L104 14 L104 26 Q97 31 91 26 Q84 31 78 26 Q71 31 65 26 Q58 31 52 26 Q45 31 39 26 Q32 31 26 26 Q19 31 13 26 Q6 31 -4 26 Z" fill="#6a1a3a" />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M${-4 + i * 13} 14 L${2.5 + i * 13} 14 L${2.5 + i * 13} 27 Q${-0.5 + i * 13} 30 ${-4 + i * 13} 26 Z`} fill="#e8c890" opacity={0.85} />
      ))}
      <rect x={-4} y={10} width={108} height={4.4} fill="#3a1020" />
      {/* 灯笼串 */}
      <path d="M-2 36 Q25 46 50 38 Q75 30 102 40" fill="none" stroke="#2a0a18" strokeWidth={0.5} />
      {[[8, 39.5], [26, 43], [44, 39.5], [62, 36.2], [80, 35.4], [94, 38]].map(([x, y], i) => (
        <g key={i}>
          <Glow id={id} x={x} y={y + 4} r={8} color="#ffb060" o={0.8} />
          <ellipse cx={x} cy={y + 4} rx={2.6} ry={3.2} fill={i % 2 ? '#e8503a' : '#f0a040'} />
          <rect x={x - 1.2} y={y + 0.4} width={2.4} height={0.9} fill="#2a0a18" />
          <rect x={x - 1.2} y={y + 6.9} width={2.4} height={0.9} fill="#2a0a18" />
        </g>
      ))}
      {/* 货箱、钱袋 */}
      <g opacity={0.9}>
        <rect x={2} y={84} width={20} height={16} fill="#3a1a20" stroke="#1a0a10" strokeWidth={0.6} />
        <path d="M2 92 L22 92 M12 84 L12 100" stroke="#1a0a10" strokeWidth={0.5} />
        <rect x={78} y={88} width={22} height={14} fill="#3a1a20" stroke="#1a0a10" strokeWidth={0.6} />
        <path d="M84 86 Q81 80 86 78 L92 78 Q97 80 94 86 Z" fill="#7a4a2a" />
      </g>
    </g>
  ),
  // 星图墙：航线、浮岛、巨大罗盘
  cartographer: (id) => (
    <g>
      <SkyGrad id={id} stops={[[0, '#0a1e2c'], [0.5, '#163f56'], [1, '#2a6a84']]} />
      <rect width={100} height={140} fill={`url(#${id}-sky)`} />
      <g transform="translate(50 50)" opacity={0.4} fill="none" stroke="#bfe6f5">
        <circle r={42} strokeWidth={0.6} />
        <circle r={36} strokeWidth={0.3} strokeDasharray="1 1.4" />
        {Array.from({ length: 32 }, (_, i) => (
          <line key={i} x1={0} y1={-42} x2={0} y2={i % 4 === 0 ? -38 : -40} strokeWidth={0.4} transform={`rotate(${i * 11.25})`} />
        ))}
        <path d="M0 -46 L3 -3 L0 46 L-3 -3 Z M-46 0 L-3 -3 L46 0 L-3 3 Z" fill="#bfe6f5" fillOpacity={0.15} strokeWidth={0.4} />
      </g>
      <g stroke="#e6f7ff" fill="none" opacity={0.6}>
        <path d="M8 26 Q20 14 34 22 T60 14 T92 24" strokeWidth={0.5} strokeDasharray="1.6 1.2" />
        <path d="M6 70 Q18 58 26 64" strokeWidth={0.5} strokeDasharray="1.6 1.2" />
      </g>
      {[[8, 26, 1], [34, 22, 0.8], [60, 14, 1.1], [92, 24, 0.9], [26, 64, 0.8]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`} fill="#0c2a3a" stroke="#bfe6f5" strokeWidth={0.4}>
          <path d="M-5 0 Q0 -1.4 5 0 L2 3 L0 6 L-2 3 Z" />
          <rect x={-1.6} y={-3} width={1.6} height={3} />
          <rect x={0.6} y={-2} width={2} height={2} />
        </g>
      ))}
      <path d="M0 96 L100 96 L100 140 L0 140 Z" fill="#0a1e2c" opacity={0.6} />
    </g>
  ),
  // 港口：灯塔光束、停泊飞艇、码头
  harbormaster: (id) => (
    <g>
      <SkyGrad id={id} stops={[[0, '#1a1030'], [0.45, '#6a3a1a'], [0.75, '#c87a2a'], [1, '#f0b050']]} />
      <rect width={100} height={140} fill={`url(#${id}-sky)`} />
      <Glow id={id} x={50} y={60} r={55} color="#ffd987" o={0.4} />
      <g opacity={0.2} fill="#fff2c4">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M50 62 L47.6 -20 L52.4 -20 Z" transform={`rotate(${i * 30} 50 62)`} />
        ))}
      </g>
      {/* 灯塔与光束 */}
      <path d="M86 40 L104 30 L104 50 Z" fill="#fff2c4" opacity={0.35} />
      <path d="M82 96 L84.4 42 L89.6 42 L92 96 Z" fill="#2a1a20" />
      <rect x={83.6} y={36} width={6.8} height={6} fill="#fff0b0" />
      <path d="M83 36 L87 31 L91 36 Z" fill="#2a1a20" />
      {/* 停泊飞艇 */}
      <g transform="translate(18 36)" fill="#3a2028">
        <ellipse rx={14} ry={4.4} />
        <path d="M-14 0 L-19 -4 L-18 0 L-19 4 Z" />
        <rect x={-4} y={4.4} width={8} height={2.4} />
        <circle cx={-1.6} cy={5.6} r={0.5} fill="#ffd987" />
        <circle cx={1.6} cy={5.6} r={0.5} fill="#ffd987" />
      </g>
      <path d="M0 92 L100 92 L100 140 L0 140 Z" fill="#2a1a20" opacity={0.75} />
      {[6, 18, 30, 70].map((x) => (
        <rect key={x} x={x} y={86} width={2} height={8} fill="#2a1a20" />
      ))}
    </g>
  ),
  // 风祠：立柱、风铃、旋风纸带
  oracle: (id) => (
    <g>
      <SkyGrad id={id} stops={[[0, '#062a26'], [0.5, '#0d4a40'], [1, '#3aa08a']]} />
      <rect width={100} height={140} fill={`url(#${id}-sky)`} />
      <Glow id={id} x={50} y={48} r={44} color="#c8fff0" o={0.45} />
      <g fill="#0a2e2a">
        <rect x={6} y={20} width={6} height={90} />
        <rect x={88} y={20} width={6} height={90} />
        <path d="M-2 16 Q50 6 102 16 L102 22 Q50 13 -2 22 Z" />
        <rect x={2} y={26} width={96} height={3} />
      </g>
      {[20, 32, 68, 80].map((x, i) => (
        <g key={x}>
          <line x1={x} y1={29} x2={x} y2={36 + (i % 2) * 4} stroke="#0a2e2a" strokeWidth={0.4} />
          <path d={`M${x - 2} ${36 + (i % 2) * 4} Q${x} ${32 + (i % 2) * 4} ${x + 2} ${36 + (i % 2) * 4} Z`} fill={GOLD.base} />
          <rect x={x - 0.7} y={37 + (i % 2) * 4} width={1.4} height={4} fill="#f4ecd0" />
        </g>
      ))}
      <g fill="none" stroke="#c8fff0" strokeLinecap="round" opacity={0.55}>
        <path d="M4 60 C16 48 32 54 26 62 C22 67 15 62 19 58" strokeWidth={1} />
        <path d="M96 52 C84 40 68 46 74 54 C78 59 85 54 81 50" strokeWidth={1} />
        <path d="M0 84 Q24 76 40 86 T100 80" strokeWidth={0.7} />
      </g>
      <path d="M0 100 L100 100 L100 140 L0 140 Z" fill="#06221e" opacity={0.6} />
    </g>
  ),
  // 天文台：穹顶开缝、望远镜、星座
  scholar: (id) => (
    <g>
      <SkyGrad id={id} stops={[[0, '#05081e'], [0.55, '#141c5a'], [1, '#2c3aa0']]} />
      <rect width={100} height={140} fill={`url(#${id}-sky)`} />
      <StarField seed={21} n={40} y1={90} color="#e6ecff" />
      <g stroke={GOLD.light} strokeWidth={0.4} opacity={0.6} fill="none">
        <path d="M10 20 L18 14 L26 18 L24 28" />
        <path d="M72 12 L80 20 L90 16 M80 20 L84 32" />
      </g>
      {[[10, 20], [18, 14], [26, 18], [24, 28], [72, 12], [80, 20], [90, 16], [84, 32]].map(([x, y], i) => (
        <Star key={i} x={x} y={y} r={1.3} fill="#fff6d8" />
      ))}
      <Glow id={id} x={50} y={50} r={40} color="#a9b8ff" o={0.35} />
      {/* 穹顶剪影 */}
      <path d="M-4 96 Q-4 60 30 54 L30 96 Z M104 96 Q104 60 70 54 L70 96 Z" fill="#0a0e30" />
      <path d="M78 56 L100 34 L103 37 L82 60 Z" fill="#1a2050" stroke={GOLD.dark} strokeWidth={0.4} />
      <circle cx={101} cy={35} r={2.6} fill="#1a2050" stroke={GOLD.base} strokeWidth={0.5} />
      <path d="M0 96 L100 96 L100 140 L0 140 Z" fill="#070a24" />
    </g>
  ),
  // 工地：脚手架、吊钩、齿轮、火花
  engineer: (id) => (
    <g>
      <SkyGrad id={id} stops={[[0, '#2a1008'], [0.5, '#7a3410'], [1, '#e08a3a']]} />
      <rect width={100} height={140} fill={`url(#${id}-sky)`} />
      <Glow id={id} x={60} y={70} r={50} color="#ffb060" o={0.35} />
      <g stroke="#2a140a" strokeWidth={1.4} opacity={0.85}>
        <path d="M6 20 L6 110 M20 20 L20 110 M6 34 L20 34 M6 54 L20 54 M6 74 L20 74 M6 34 L20 54 M20 54 L6 74" fill="none" />
        <path d="M30 6 L100 6 M40 6 L40 0 M88 6 L88 30" fill="none" />
      </g>
      <path d="M88 30 Q84 34 88 38 Q92 36 90 32" fill="none" stroke="#2a140a" strokeWidth={1.2} />
      <g transform="translate(78 22)" fill="#2a140a" opacity={0.75}>
        {Array.from({ length: 10 }, (_, i) => (
          <rect key={i} x={-2} y={-14} width={4} height={5} transform={`rotate(${i * 36})`} />
        ))}
        <circle r={11} />
        <circle r={4} fill="#7a3410" />
      </g>
      <g fill="#ffd987">
        {[[30, 40], [34, 36], [26, 34], [38, 44], [70, 60], [74, 56]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={0.6 + (i % 3) * 0.3} />
        ))}
      </g>
      <path d="M0 98 L100 98 L100 140 L0 140 Z" fill="#2a140a" opacity={0.7} />
    </g>
  ),
  // 城墙哨塔：垛口、烽火、探照光
  warden: (id) => (
    <g>
      <SkyGrad id={id} stops={[[0, '#14060a'], [0.5, '#4f0f0c'], [1, '#a83a28']]} />
      <rect width={100} height={140} fill={`url(#${id}-sky)`} />
      <path d="M14 20 L-10 0 L4 0 Z" fill="#ffd9b0" opacity={0.18} />
      <path d="M86 18 L110 -6 L114 8 Z" fill="#ffd9b0" opacity={0.22} />
      <g fill="#1e0606">
        <rect x={4} y={20} width={18} height={90} />
        <path d="M2 20 L24 20 L24 14 L20 14 L20 17 L15 17 L15 14 L11 14 L11 17 L6 17 L6 14 L2 14 Z" />
        <rect x={78} y={18} width={18} height={90} />
        <path d="M76 18 L98 18 L98 12 L94 12 L94 15 L89 15 L89 12 L85 12 L85 15 L80 15 L80 12 L76 12 Z" />
      </g>
      <Glow id={id} x={13} y={10} r={14} color="#ffb040" />
      <path d="M10 14 Q12 6 13 2 Q15 7 16 14 Z" fill="#ffc060" />
      <Glow id={id} x={87} y={8} r={12} color="#ffb040" o={0.8} />
      <path d="M0 100 L100 100 L100 140 L0 140 Z" fill="#1e0606" />
      <path d="M0 100 L100 100 L100 104 L94 104 L94 101 L88 101 L88 104 L12 104 L12 101 L6 101 L6 104 L0 104 Z" fill="#2e0c0a" />
    </g>
  ),
};

// ---------- 人物 ----------

function Mistwalker({ id }: { id: string }) {
  const cloak = '#3c3a78';
  return (
    <g>
      {/* 后摆斗篷 */}
      <Cloth id={id} d="M4 104 C6 84 18 72 34 68 L66 68 C82 72 94 84 96 104 Z" fill="#2c2a5c" />
      <Folds d="M22 80 Q24 92 20 104 M78 80 Q76 92 80 104 M36 74 Q38 90 34 104 M64 74 Q62 90 66 104" o={0.4} />
      {/* 尖兜帽：标志性剪影 */}
      <Cloth id={id} d="M50 6 C56 10 72 22 76 44 C78 58 74 70 66 78 L34 78 C26 70 22 58 24 44 C28 24 42 12 50 6 Z" fill={cloak} />
      <Folds d="M50 6 C48 14 47 22 48 30 M38 22 Q34 36 33 52 M64 24 Q68 38 68 54" color="#0a0820" o={0.5} w={0.8} />
      <Folds d="M44 12 Q40 20 38 28" color="#b8b4f0" o={0.35} w={0.7} />
      {/* 兜帽内阴影脸 */}
      <path d="M50 26 C61 26 66 36 65 48 C64 58 58 66 50 66 C42 66 36 58 35 48 C34 36 39 26 50 26 Z" fill="#06071a" />
      <path d="M50 26 C61 26 66 36 65 48 C64 58 58 66 50 66" fill="none" stroke="#8a86d0" strokeWidth={0.5} opacity={0.4} />
      {/* 发光眼 */}
      <Glow id={id} x={44.5} y={45} r={6} color="#8fe3ff" />
      <Glow id={id} x={55.5} y={45} r={6} color="#8fe3ff" />
      <path d="M41.2 45 Q44.5 42.8 47.8 45 Q44.5 46.6 41.2 45 Z" fill="#e6fbff" />
      <path d="M52.2 45 Q55.5 42.8 58.8 45 Q55.5 46.6 52.2 45 Z" fill="#e6fbff" />
      {/* 面巾 */}
      <path d="M36 50 Q50 57 64 50 L63 60 Q50 70 37 60 Z" fill="#26245a" stroke="#0a0820" strokeWidth={0.6} />
      <Folds d="M40 56 Q50 61 60 56 M42 60 Q50 64 58 60" color="#8a86d0" o={0.4} w={0.5} />
      {/* 胸针 */}
      <circle cx={50} cy={76} r={3.4} fill={BRASS.base} stroke={BRASS.deep} strokeWidth={0.5} />
      <circle cx={50} cy={76} r={1.8} fill="#6ad0ff" />
      <circle cx={49.4} cy={75.4} r={0.6} fill="#fff" />
      {/* 雾灯（手提） */}
      <g transform="translate(24 84)">
        <path d="M-2 -14 Q0 -20 2 -14" fill="none" stroke={BRASS.base} strokeWidth={0.8} />
        <Glow id={id} x={0} y={-4} r={14} color="#a9c8ff" />
        <path d="M-4 -13 L4 -13 L5 -3 Q0 1 -5 -3 Z" fill="#cfe6ff" stroke={BRASS.base} strokeWidth={0.8} />
        <path d="M-4.4 -9 L4.6 -9 M0 -13 L0 -1" stroke={BRASS.dark} strokeWidth={0.4} />
        <circle cx={0} cy={-6} r={1.8} fill="#fff" />
        <ellipse cx={0} cy={2} rx={4.6} ry={3.2} fill="#cfc0f0" stroke="#3a3070" strokeWidth={0.4} />
      </g>
      {/* 缠绕雾带 */}
      <g fill="none" stroke={MIST.light} strokeLinecap="round">
        <path d="M14 98 C22 88 34 96 46 90 C58 84 66 94 80 88 C86 86 92 88 96 86" strokeWidth={1.8} opacity={0.5} />
        <path d="M30 74 C20 66 22 56 30 54" strokeWidth={1} opacity={0.4} />
      </g>
    </g>
  );
}

function Broker({ id }: { id: string }) {
  const coat = '#4a1d3e';
  const skin = SKIN.mid;
  return (
    <g>
      <Cloth id={id} d="M6 104 C8 84 22 72 40 70 L60 70 C78 72 92 84 94 104 Z" fill={coat} />
      {/* 翻领 */}
      <path d="M38 70 L46 92 L50 76 L54 92 L62 70 L58 69 L50 80 L42 69 Z" fill="#6a2a56" stroke="#1a0a14" strokeWidth={0.5} />
      <path d="M42 71 L50 80 L58 71 L56 70 L50 76 L44 70 Z" fill="#f2ead8" />
      {/* 领巾与宝石别针 */}
      <path d="M46 74 Q50 78 54 74 L53 82 Q50 86 47 82 Z" fill={SUIT_COLORS.guard.dark} />
      <circle cx={50} cy={79} r={1.6} fill="#ffd0e8" stroke={BRASS.base} strokeWidth={0.5} />
      <Folds d="M20 86 Q24 94 22 104 M80 86 Q76 94 78 104" o={0.4} />
      {/* 金线怀表链 */}
      <path d="M58 94 Q64 98 70 94" fill="none" stroke={BRASS.light} strokeWidth={0.6} strokeDasharray="0.8 0.6" />
      <Neck skin={skin} top={54} bottom={70} />
      <Head id={id} skin={skin} cy={46} rx={12} ry={14.6} chin={0.45} />
      {/* 鬓发 */}
      <path d="M38 40 C37 46 38 50 39 52 L40 42 Z M62 40 C63 46 62 50 61 52 L60 42 Z" fill="#2a1418" />
      {/* 眯眼狡笑 */}
      <Eyes id={id} y={46} dx={5} iris="#6a2a1a" skin={skin} lid={0.45} look={0.4} />
      <Brows y={41.4} dx={5} tilt={-0.6} color="#2a1418" />
      <Nose y={46.6} skin={skin} />
      {/* 八字胡与歪笑 */}
      <path d="M44 55 Q47 53.4 50 54.6 Q53 53.4 56 55 Q59 55 60.4 52.4 Q60 56.6 56 56.4 Q53 56 50 55.6 Q47 56 44 56.4 Q40 56.6 39.6 52.4 Q41 55 44 55 Z" fill="#2a1418" />
      <path d="M46 59 Q51 61.2 55.4 58" fill="none" stroke="#5a1a1a" strokeWidth={0.9} strokeLinecap="round" />
      <path d="M55.4 58 L56.4 57" stroke="#5a1a1a" strokeWidth={0.7} strokeLinecap="round" />
      {/* 单片镜 */}
      <circle cx={55} cy={46} r={4.2} fill="#e8f4ff" fillOpacity={0.18} stroke={BRASS.light} strokeWidth={1} />
      <path d="M52.6 43.6 Q54 42.6 55.6 42.8" fill="none" stroke="#fff" strokeWidth={0.6} opacity={0.8} />
      <path d="M59 48 Q64 58 61 70 Q60 76 58 80" fill="none" stroke={BRASS.light} strokeWidth={0.5} strokeDasharray="0.8 0.6" />
      {/* 宽檐高帽 + 羽毛 */}
      <ellipse cx={50} cy={34} rx={24} ry={4.4} fill="#1a0c1c" />
      <path d="M26.4 34.4 Q50 39.6 73.6 34.4" fill="none" stroke="#4a2a4a" strokeWidth={0.6} />
      <path d="M37 34 L38.6 8 Q50 4.4 61.4 8 L63 34 Z" fill="#22122a" />
      <path d="M37 34 L38.6 8 Q50 4.4 61.4 8 L63 34 Z" fill={`url(#${id}-cs)`} />
      <path d="M40 10 Q41 22 40 32" stroke="#6a4a6a" strokeWidth={0.8} opacity={0.6} fill="none" />
      <rect x={37.4} y={26} width={25.2} height={4.4} fill="#a8487a" />
      <rect x={37.4} y={26} width={25.2} height={1} fill="#e07ab0" opacity={0.7} />
      <path d="M61 28 C72 18 78 8 72 -2 C71 8 66 16 59 24 Z" fill="#e9c46a" stroke={GOLD.dark} strokeWidth={0.5} />
      <path d="M62 26 C69 18 73 10 72 2" fill="none" stroke={GOLD.dark} strokeWidth={0.5} />
      {[6, 10, 14, 18].map((y, i) => (
        <path key={y} d={`M${71 - i * 2} ${y} l3 -2`} stroke={GOLD.dark} strokeWidth={0.4} />
      ))}
      {/* 抛起的金币与手 */}
      <g>
        <Glow id={id} x={82} y={70} r={9} color="#ffe08a" />
        <ellipse cx={82} cy={70} rx={4.2} ry={1.8} fill={GOLD.base} stroke={GOLD.light} strokeWidth={0.6} transform="rotate(-20 82 70)" />
        <path d="M80 77 Q82 79 84 77" fill="none" stroke={GOLD.light} strokeWidth={0.4} opacity={0.6} />
        <Star x={88} y={66} r={2} fill="#fff" />
      </g>
      {/* 契约卷与火漆 */}
      <g transform="rotate(-10 22 92)">
        <rect x={10} y={86} width={22} height={13} rx={1} fill="#f1e3bd" stroke={GOLD.dark} strokeWidth={0.5} />
        <path d="M13 90 L28 90 M13 93 L26 93 M13 96 L22 96" stroke="#7a5a3a" strokeWidth={0.5} />
        <circle cx={28} cy={96} r={2.6} fill="#b8336e" stroke="#5a0a2a" strokeWidth={0.4} />
      </g>
    </g>
  );
}

function Cartographer({ id }: { id: string }) {
  const skin = SKIN.light;
  const hair = '#8a3a1c';
  return (
    <g>
      {/* 后发（卷） */}
      <path d="M36 40 C28 52 30 66 26 74 C34 76 40 70 40 60 Z M64 40 C72 52 70 66 74 74 C66 76 60 70 60 60 Z" fill={hair} />
      <Folds d="M30 56 Q32 64 29 72 M70 56 Q68 64 71 72" color="#e08a5a" o={0.5} w={0.6} />
      <Cloth id={id} d="M8 104 C10 84 24 72 42 70 L58 70 C76 72 90 84 92 104 Z" fill="#244a60" />
      {/* 皮背带与围巾 */}
      <path d="M30 76 L40 104 M70 76 L60 104" stroke="#5a3418" strokeWidth={3} />
      <path d="M30 76 L40 104" stroke="#8a5a2a" strokeWidth={0.6} />
      <path d="M36 70 Q50 80 64 70 L63 77 Q50 86 37 77 Z" fill="#e9dcb8" stroke={GOLD.dark} strokeWidth={0.5} />
      <Folds d="M40 74 Q50 80 60 74" color="#8a6a3a" o={0.5} w={0.5} />
      <Neck skin={skin} top={54} bottom={70} />
      <Head id={id} skin={skin} cy={46} rx={12} ry={14.6} chin={0.42} blush="#ea8a7a" />
      {/* 刘海与发丝 */}
      <path d="M37 44 C34 30 44 24 52 26 C61 25 68 32 63 46 C61 38 56 34 50 35 C45 35 40 38 37 44 Z" fill={hair} />
      <path d="M40 36 Q46 31 54 32 M44 34 Q50 30 58 33" fill="none" stroke="#e08a5a" strokeWidth={0.5} opacity={0.7} />
      <path d="M37 44 Q36 50 38 54 M63 46 Q64 50 62 53" fill="none" stroke={hair} strokeWidth={1.6} strokeLinecap="round" />
      {/* 额上护目镜 */}
      <path d="M36.5 35 Q50 30.4 63.5 35" fill="none" stroke="#3a2516" strokeWidth={2} />
      {[44, 56].map((x) => (
        <g key={x}>
          <circle cx={x} cy={33.4} r={4.4} fill={BRASS.base} stroke={BRASS.deep} strokeWidth={0.5} />
          <circle cx={x} cy={33.4} r={3.2} fill="#7fd0ec" />
          <path d={`M${x - 2} ${32} L${x} ${31}`} stroke="#fff" strokeWidth={0.8} strokeLinecap="round" />
        </g>
      ))}
      <Eyes id={id} y={46.4} dx={5} iris="#2a7a8a" skin={skin} look={-0.3} />
      <Brows y={41.6} dx={5} tilt={-0.4} color="#6a2a14" w={1} />
      <Nose y={47} skin={skin} len={4.4} />
      <path d="M46.4 54.6 Q50 57 53.8 54.4" fill="none" stroke="#9a3a2a" strokeWidth={0.9} strokeLinecap="round" />
      <path d="M47.6 55.6 Q50 56.4 52.6 55.4" fill="none" stroke="#e08a7a" strokeWidth={0.6} opacity={0.7} />
      {/* 耳后羽毛笔 */}
      <path d="M62 42 L74 22" stroke="#f2ead8" strokeWidth={0.6} />
      <path d="M74 22 Q70 24 66 34 Q70 30 74 22 Z M74 22 Q75 28 68 36" fill="#f2ead8" stroke="#a89a7a" strokeWidth={0.3} />
      {/* 展开的地图卷轴 */}
      <g transform="rotate(-6 50 92)">
        <path d="M20 80 L80 80 L80 100 L20 100 Z" fill="#f1e3bd" stroke={GOLD.dark} strokeWidth={0.6} />
        <path d="M20 80 L80 80 L80 100 L20 100 Z" fill={`url(#${id}-cs)`} opacity={0.6} />
        <rect x={17} y={78} width={4} height={24} rx={2} fill="#9a6a38" stroke="#5a3418" strokeWidth={0.5} />
        <rect x={79} y={78} width={4} height={24} rx={2} fill="#9a6a38" stroke="#5a3418" strokeWidth={0.5} />
        <path d="M26 96 Q34 84 44 90 T64 86 T74 92" fill="none" stroke="#a0412f" strokeWidth={0.8} strokeDasharray="1.8 1.2" />
        <path d="M62 83 L66 87 M66 83 L62 87" stroke="#a0412f" strokeWidth={1} />
        <path d="M28 85 Q32 82 37 85 Q35 89 29 88 Z M48 94 Q53 92 57 95 Q53 98 48 96 Z" fill="#8fc7b5" opacity={0.85} />
        <g transform="translate(73 85)" stroke={BRASS.dark} strokeWidth={0.4}>
          <circle r={3} fill="none" />
          <path d="M0 -3.6 L0.8 0 L0 3.6 L-0.8 0 Z" fill="#a0412f" />
        </g>
      </g>
      {/* 两脚规 */}
      <g transform="translate(86 70) rotate(20)">
        <path d="M0 0 L-3 18 M0 0 L3 18" stroke="#c8ccd8" strokeWidth={1} strokeLinecap="round" />
        <circle r={1.6} fill={BRASS.base} />
      </g>
    </g>
  );
}

function Harbormaster({ id }: { id: string }) {
  const navy = '#1d2a5e';
  const skin = SKIN.deep;
  return (
    <g>
      <Cloth id={id} d="M4 104 C6 84 20 72 38 70 L62 70 C80 72 94 84 96 104 Z" fill={navy} />
      <path d="M44 70 L50 104 L56 70 Z" fill="#e8e2d0" stroke="#1a1a2a" strokeWidth={0.4} />
      <path d="M47 72 L50 84 L53 72 Z" fill="#1a1a2a" />
      <path d="M40 70 L48 104 M60 70 L52 104" stroke="#0e1636" strokeWidth={1.4} />
      {[80, 87, 94, 101].map((y) => (
        <g key={y}>
          <circle cx={42.6} cy={y} r={1.4} fill={BRASS.light} stroke={BRASS.deep} strokeWidth={0.3} />
          <circle cx={57.4} cy={y} r={1.4} fill={BRASS.light} stroke={BRASS.deep} strokeWidth={0.3} />
        </g>
      ))}
      {/* 金穗带 */}
      <path d="M24 78 Q32 90 42 88" fill="none" stroke={BRASS.light} strokeWidth={1.2} />
      <path d="M24 80 Q32 93 42 91" fill="none" stroke={BRASS.base} strokeWidth={0.8} />
      {/* 肩章 */}
      {[20, 80].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={76} rx={10} ry={4} fill={BRASS.base} stroke={BRASS.deep} strokeWidth={0.5} />
          <ellipse cx={x} cy={75.2} rx={8} ry={2.4} fill={BRASS.light} />
          {[-7, -4.5, -2, 0.5, 3, 5.5].map((o) => (
            <line key={o} x1={x + o} y1={79} x2={x + o * 1.15} y2={85} stroke={BRASS.base} strokeWidth={1} strokeLinecap="round" />
          ))}
        </g>
      ))}
      <Folds d="M14 90 Q18 98 16 104 M86 90 Q82 98 84 104" o={0.45} />
      <Neck skin={skin} top={54} bottom={70} />
      <Head id={id} skin={skin} cy={46} rx={12.6} ry={15} chin={0.55} blush={null} />
      {/* 白须 */}
      <path d="M37 46 C37 60 42 68 50 68 C58 68 63 60 63 46 C61 52 58 56 55 56 Q50 54 45 56 C42 56 39 52 37 46 Z" fill="#e8e6e0" stroke="#9a9890" strokeWidth={0.4} />
      <Folds d="M41 56 Q42 62 45 65 M50 58 L50 67 M59 56 Q58 62 55 65" color="#8a8880" o={0.6} w={0.5} />
      <path d="M44 56.4 Q50 54 56 56.4 Q53 58.6 50 58 Q47 58.6 44 56.4 Z" fill="#f4f2ec" />
      <path d="M46.6 59.6 Q50 61 53.4 59.6" fill="none" stroke="#5a2a1a" strokeWidth={0.9} strokeLinecap="round" />
      <Eyes id={id} y={46.4} dx={5.2} iris="#3a2414" skin={skin} lid={0.2} />
      <Brows y={41.4} dx={5.2} tilt={0.4} color="#efece4" w={1.6} />
      <Nose y={46.8} skin={skin} len={5} />
      {/* 船长帽 */}
      <path d="M31 36 Q30 22 50 19 Q70 22 69 36 Z" fill="#f2efe4" stroke="#1a1a2a" strokeWidth={0.5} />
      <path d="M33 28 Q50 22 67 28" fill="none" stroke="#c8c4b4" strokeWidth={0.6} />
      <rect x={32} y={31.6} width={36} height={5} fill={navy} stroke="#0a1030" strokeWidth={0.4} />
      <path d="M32 34 L68 34" stroke={BRASS.light} strokeWidth={0.6} />
      <path d="M33 36.6 Q50 44 67 36.6 Q50 40 33 36.6 Z" fill="#0c1024" />
      <path d="M36 37.6 Q50 42 64 37.6" fill="none" stroke="#fff" strokeWidth={0.4} opacity={0.4} />
      <g transform="translate(50 27)">
        <path d="M-6 1 Q-4 -4 0 -5 Q4 -4 6 1" fill="none" stroke={BRASS.light} strokeWidth={0.8} />
        <circle r={3.6} fill={BRASS.base} stroke={BRASS.deep} strokeWidth={0.4} />
        <path d="M0 -2.4 L0 2.4 M-2 1 Q0 3.2 2 1 M-1.2 -1.4 L1.2 -1.4" stroke={BRASS.deep} strokeWidth={0.7} fill="none" strokeLinecap="round" />
      </g>
      {/* 望远镜（夹在臂下） */}
      <g transform="rotate(-24 80 92)">
        <rect x={64} y={89} width={32} height={6} rx={1.4} fill={BRASS.base} stroke={BRASS.deep} strokeWidth={0.5} />
        <rect x={64} y={89} width={32} height={2} rx={1} fill={BRASS.hi} opacity={0.6} />
        <rect x={72} y={88.4} width={2} height={7.2} fill={BRASS.dark} />
        <rect x={84} y={88.4} width={2} height={7.2} fill={BRASS.dark} />
        <rect x={94} y={88} width={3} height={8} rx={1} fill="#3a2418" />
      </g>
      {/* 胸前潮汐钥匙 */}
      <g transform="translate(30 92) rotate(-25)">
        <Glow id={id} x={0} y={0} r={7} color="#ffe08a" o={0.7} />
        <circle cx={0} cy={-5} r={3} fill="none" stroke={BRASS.light} strokeWidth={1.3} />
        <path d="M0 -2 L0 7 M0 4 L2.4 4 M0 6.4 L2 6.4" stroke={BRASS.light} strokeWidth={1.3} strokeLinecap="round" />
      </g>
    </g>
  );
}

function Oracle({ id }: { id: string }) {
  const robe = '#e4f2ec';
  const teal = SUIT_COLORS.shrine.base;
  const skin = SKIN.light;
  return (
    <g>
      {/* 飘纱 */}
      <path d="M34 30 C24 46 20 64 8 82 C18 84 28 78 34 72 C34 58 36 44 40 34 Z" fill={teal} opacity={0.5} />
      <path d="M66 30 C78 44 86 60 96 74 C86 78 76 74 66 70 C66 56 64 44 60 34 Z" fill={teal} opacity={0.5} />
      <path d="M12 80 C20 70 28 60 34 40 M90 72 C80 62 72 50 66 38" fill="none" stroke="#c8fff0" strokeWidth={0.5} opacity={0.7} />
      <Cloth id={id} d="M8 104 C10 84 24 72 42 70 L58 70 C76 72 90 84 92 104 Z" fill={robe} />
      <path d="M40 70 L35 104 L44 104 L47 73 Z M60 70 L65 104 L56 104 L53 73 Z" fill={teal} stroke={BRASS.dark} strokeWidth={0.4} />
      <path d="M38 80 L45 80 M37 90 L45 90 M62 80 L55 80 M63 90 L55 90" stroke={BRASS.light} strokeWidth={0.6} />
      <Folds d="M20 84 Q22 94 18 104 M80 84 Q78 94 82 104 M28 78 Q30 90 28 104" color="#4a7a70" o={0.45} />
      <Neck skin={skin} top={54} bottom={70} w={5.6} />
      <Head id={id} skin={skin} cy={46} rx={11.4} ry={14.6} chin={0.4} blush="#f09a8a" />
      {/* 长发 */}
      <path d="M38.6 38 C36 50 37 62 34 72 L39 70 C40 60 40 50 41 42 Z M61.4 38 C64 50 63 62 66 72 L61 70 C60 60 60 50 59 42 Z" fill="#1a2a2a" />
      {/* 闭目冥想 */}
      <path d="M42 46.6 Q45 48.8 48 46.6 M52 46.6 Q55 48.8 58 46.6" fill="none" stroke={FACE_INK} strokeWidth={0.9} strokeLinecap="round" />
      <path d="M42.4 47.2 l-0.8 0.8 M57.6 47.2 l0.8 0.8" stroke={FACE_INK} strokeWidth={0.5} />
      <Brows y={42.2} dx={5} color="#4a3a2a" w={0.8} tilt={-0.6} />
      <Nose y={46.6} skin={skin} len={4.4} />
      <path d="M47.4 54.4 Q50 55.8 52.6 54.4" fill="none" stroke="#a84a4a" strokeWidth={0.9} strokeLinecap="round" />
      <circle cx={50} cy={39} r={1.1} fill={teal} stroke="#fff" strokeWidth={0.3} />
      {/* 高冠：旋风纹 */}
      <path d="M36 37 L39 12 Q50 0 61 12 L64 37 Q50 32 36 37 Z" fill={teal} stroke="#063a32" strokeWidth={0.5} />
      <path d="M36 37 L39 12 Q50 0 61 12 L64 37 Q50 32 36 37 Z" fill={`url(#${id}-cs)`} />
      <path d="M50 29 C43 29 42 20 49 19 C55 18 56 25 51 26 C48.4 26.4 48 23.6 50 23.2" fill="none" stroke={BRASS.light} strokeWidth={1.1} strokeLinecap="round" />
      <path d="M36 37 Q50 32 64 37" fill="none" stroke={BRASS.light} strokeWidth={1.4} />
      <path d="M40 14 Q44 10 48 9" fill="none" stroke="#fff" strokeWidth={0.6} opacity={0.5} />
      <circle cx={50} cy={4} r={2.2} fill={BRASS.light} />
      <Glow id={id} x={50} y={4} r={5} color="#fff2c4" o={0.7} />
      {/* 手持风铃 */}
      <g transform="translate(78 78)">
        <ellipse cx={0} cy={14} rx={5} ry={4} fill={skin} stroke={FACE_INK} strokeWidth={0.4} />
        <line x1={0} y1={10} x2={0} y2={-14} stroke="#5a3a1a" strokeWidth={0.8} />
        <path d="M-6 -14 Q0 -20 6 -14 Z" fill={BRASS.base} stroke={BRASS.deep} strokeWidth={0.4} />
        {[-4, -1.4, 1.4, 4].map((x, i) => (
          <g key={x}>
            <line x1={x} y1={-14} x2={x} y2={-6 + i * 1.6} stroke={BRASS.dark} strokeWidth={0.3} />
            <rect x={x - 0.6} y={-6 + i * 1.6} width={1.2} height={4} fill={i % 2 ? '#c8fff0' : BRASS.light} />
          </g>
        ))}
        <path d="M0 -6 L0 4" stroke={BRASS.dark} strokeWidth={0.3} />
        <rect x={-1.6} y={4} width={3.2} height={6} fill="#f4ecd0" stroke="#c0392b" strokeWidth={0.3} />
      </g>
      {/* 吊坠 */}
      <circle cx={50} cy={82} r={4.2} fill={BRASS.base} stroke={BRASS.deep} strokeWidth={0.5} />
      <path d="M50 84.4 C47.6 84.4 47.6 80 50 80 C52 80 52 83 50.6 83" fill="none" stroke={BRASS.deep} strokeWidth={0.7} />
    </g>
  );
}

function Scholar({ id }: { id: string }) {
  const robe = '#222c6e';
  const skin = SKIN.tan;
  return (
    <g>
      <Cloth id={id} d="M6 104 C8 84 22 72 40 70 L60 70 C78 72 92 84 94 104 Z" fill={robe} />
      <path d="M40 70 Q50 78 60 70" fill="none" stroke={BRASS.base} strokeWidth={2} />
      {[[24, 88], [32, 96], [70, 90], [78, 98], [18, 100]].map(([x, y], i) => (
        <Star key={i} x={x} y={y} r={1.2} fill="#d4dcff" opacity={0.8} />
      ))}
      <Folds d="M18 86 Q22 96 20 104 M82 86 Q78 96 80 104" o={0.45} />
      <Neck skin={skin} top={54} bottom={70} />
      <Head id={id} skin={skin} cy={46} rx={12.2} ry={15} chin={0.5} blush={null} />
      {/* 白鬓、长须 */}
      <path d="M37.6 40 C35.6 46 36 52 38 56 L39.4 42 Z M62.4 40 C64.4 46 64 52 62 56 L60.6 42 Z" fill="#ecebe6" />
      <path d="M41 54 C40 64 44 76 50 84 C56 76 60 64 59 54 Q55 58 50 57 Q45 58 41 54 Z" fill="#efeee8" stroke="#a8a8a0" strokeWidth={0.4} />
      <Folds d="M45 60 Q46 70 49 80 M50 59 L50 82 M55 60 Q54 70 51 80" color="#9a9a92" o={0.6} w={0.5} />
      <path d="M44 55 Q50 52.6 56 55 Q53 56.6 50 56 Q47 56.6 44 55 Z" fill="#f8f7f2" />
      <Eyes id={id} y={46.4} dx={5.2} iris="#3a4a8a" skin={skin} lid={0.25} look={0.2} />
      {/* 圆眼镜 */}
      <circle cx={44.8} cy={46.4} r={4} fill="#dfe9ff" fillOpacity={0.15} stroke={BRASS.light} strokeWidth={0.9} />
      <circle cx={55.2} cy={46.4} r={4} fill="#dfe9ff" fillOpacity={0.15} stroke={BRASS.light} strokeWidth={0.9} />
      <path d="M48.8 46 Q50 45 51.2 46" fill="none" stroke={BRASS.light} strokeWidth={0.7} />
      <path d="M42.4 44.6 L44 43.4 M52.8 44.6 L54.4 43.4" stroke="#fff" strokeWidth={0.6} opacity={0.8} />
      <path d="M41 41 Q44.5 39.4 48 41 M52 41 Q55.5 39.4 59 41" fill="none" stroke="#ecebe6" strokeWidth={1.4} strokeLinecap="round" />
      <Nose y={46.8} skin={skin} len={5.4} />
      {/* 尖帽 */}
      <path d="M33 37 Q42 20 54 2 Q57 14 67 37 Q50 32 33 37 Z" fill="#1a2158" stroke="#080a28" strokeWidth={0.5} />
      <path d="M33 37 Q42 20 54 2 Q57 14 67 37 Q50 32 33 37 Z" fill={`url(#${id}-cs)`} />
      <path d="M33 37 Q50 32 67 37" fill="none" stroke={BRASS.light} strokeWidth={1.4} />
      <path d="M55.6 19 A5 5 0 1 1 49.6 25 A3.8 3.8 0 1 0 55.6 19 Z" fill={BRASS.light} />
      <Star x={44} y={20} r={2} fill={BRASS.light} />
      <Star x={58} y={30} r={1.2} fill={BRASS.light} />
      {/* 发光的书 */}
      <Glow id={id} x={50} y={88} r={22} color="#c8d4ff" o={0.6} />
      <path d="M24 86 Q37 81 50 88 Q63 81 76 86 L76 101 Q63 96 50 103 Q37 96 24 101 Z" fill="#f4ecd2" stroke="#5a4a2a" strokeWidth={0.5} />
      <path d="M50 88 L50 103" stroke="#8a7a5a" strokeWidth={0.7} />
      <path d="M28 90 Q38 87 46 91 M28 94 Q38 91 46 95 M54 91 Q62 87 72 90 M54 95 Q62 91 72 94" fill="none" stroke="#7a80a8" strokeWidth={0.5} />
      {/* 悬浮小天仪 */}
      <g transform="translate(80 62)">
        <ellipse rx={9} ry={3} fill="none" stroke={BRASS.light} strokeWidth={0.6} transform="rotate(-20)" />
        <ellipse rx={6} ry={2} fill="none" stroke={BRASS.base} strokeWidth={0.5} transform="rotate(30)" />
        <circle r={2.4} fill="#ffd987" />
        <circle cx={8} cy={-3} r={1.1} fill="#a9b8ff" />
        <circle cx={-5} cy={3.4} r={0.9} fill="#e8a080" />
      </g>
    </g>
  );
}

function Engineer({ id }: { id: string }) {
  const skin = SKIN.mid;
  return (
    <g>
      {/* 扛在肩上的大扳手 */}
      <g transform="rotate(-38 26 56)">
        <rect x={23} y={26} width={6} height={52} rx={2} fill="#9aa3b5" stroke="#3a4050" strokeWidth={0.5} />
        <rect x={23} y={26} width={2} height={52} fill="#e0e6f0" opacity={0.6} />
        <path d="M17 16 Q26 32 35 16 L31 16 L29 22 L23 22 L21 16 Z" fill="#9aa3b5" stroke="#3a4050" strokeWidth={0.5} />
      </g>
      <Cloth id={id} d="M6 104 C8 84 22 72 40 70 L60 70 C78 72 92 84 94 104 Z" fill="#5a3a22" />
      {/* 皮围裙 */}
      <path d="M36 74 L64 74 L66 104 L34 104 Z" fill="#8a5a32" stroke="#3a2010" strokeWidth={0.5} />
      <path d="M36 74 L64 74 L66 104 L34 104 Z" fill={`url(#${id}-cs)`} />
      <rect x={40} y={86} width={20} height={8} fill="#6a4020" stroke="#3a2010" strokeWidth={0.4} />
      {[43, 46, 49].map((x) => (
        <path key={x} d={`M${x} 86 L${x} 81.6 M${x - 1} 81.6 L${x + 1} 81.6`} stroke="#c8d0dc" strokeWidth={0.8} />
      ))}
      <circle cx={55} cy={90} r={3} fill="#e8c040" stroke="#5a3a22" strokeWidth={0.5} />
      {/* 机械肩甲 */}
      <path d="M62 74 C72 70 86 76 90 90 L74 92 C72 84 68 80 62 79 Z" fill={GOLD.copper} stroke="#3a1a0a" strokeWidth={0.5} />
      <path d="M64 75 C72 72 82 76 86 84" fill="none" stroke="#ffc890" strokeWidth={0.8} opacity={0.6} />
      {[[70, 77], [78, 80], [84, 86]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.1} fill={BRASS.light} stroke="#3a1a0a" strokeWidth={0.3} />
      ))}
      <g transform="translate(80 92)">
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={-1} y={-6} width={2} height={2.4} fill={BRASS.dark} transform={`rotate(${i * 45})`} />
        ))}
        <circle r={4.6} fill={BRASS.base} stroke={BRASS.deep} strokeWidth={0.4} />
        <circle r={1.6} fill="#3a1a0a" />
      </g>
      <Neck skin={skin} top={54} bottom={70} />
      <Head id={id} skin={skin} cy={46} rx={12.4} ry={14.8} chin={0.52} />
      {/* 头巾 */}
      <path d="M36.6 40 C36 26 64 26 63.4 40 Q50 34 36.6 40 Z" fill="#d0662a" stroke="#5a2a0a" strokeWidth={0.5} />
      <path d="M40 32 Q50 28 60 32" fill="none" stroke="#ffb070" strokeWidth={0.6} opacity={0.7} />
      <path d="M62 37 L72 32 L70 42 Z M64 39 L74 42 L68 46 Z" fill="#c05a20" stroke="#5a2a0a" strokeWidth={0.4} />
      {/* 推到额上的焊接护目镜 */}
      <rect x={36.6} y={37.4} width={26.8} height={2.4} fill="#2b1a10" />
      {[44.4, 55.6].map((x) => (
        <g key={x}>
          <circle cx={x} cy={37.6} r={4.6} fill={BRASS.base} stroke={BRASS.deep} strokeWidth={0.6} />
          <circle cx={x} cy={37.6} r={3.4} fill="#1c3a30" />
          <path d={`M${x - 2} ${36.2} L${x} ${35}`} stroke="#ffb35c" strokeWidth={0.9} strokeLinecap="round" />
        </g>
      ))}
      <Eyes id={id} y={47} dx={5.2} iris="#4a2a10" skin={skin} look={0.4} />
      <Brows y={42.6} dx={5.2} tilt={-0.8} color="#3a1a0a" w={1.4} />
      <Nose y={47.4} skin={skin} len={4.8} />
      {/* 露齿笑 */}
      <path d="M44.4 55 Q50 61 55.6 55 Q50 56.6 44.4 55 Z" fill="#fff" stroke="#5a1a0a" strokeWidth={0.7} strokeLinejoin="round" />
      <path d="M45.4 55.8 Q50 59.6 54.6 55.8" fill="none" stroke="#e0c8b0" strokeWidth={0.3} />
      {/* 煤灰 */}
      <path d="M40 54 Q42 56 44 55.6" fill="none" stroke="#3a2010" strokeWidth={0.8} opacity={0.4} />
      {/* 火花 */}
      <g fill="#ffe08a">
        <Star x={88} y={64} r={2.2} fill="#fff2c4" />
        <circle cx={84} cy={60} r={0.7} />
        <circle cx={92} cy={70} r={0.6} />
      </g>
    </g>
  );
}

function Warden({ id }: { id: string }) {
  const steel = '#9aa4ba';
  const steelDark = '#4d5670';
  const skin = SKIN.tan;
  return (
    <g>
      {/* 长枪 */}
      <rect x={81} y={12} width={2.8} height={94} fill="#5a3418" stroke="#2a1408" strokeWidth={0.4} />
      <path d="M82.4 -2 L87.4 12 L82.4 17 L77.4 12 Z" fill={steel} stroke={steelDark} strokeWidth={0.5} />
      <path d="M82.4 -2 L82.4 17 L77.4 12 Z" fill="#e8ecf4" opacity={0.6} />
      <path d="M82.4 17 L90 22 L82.4 26 Z" fill={SUIT_COLORS.guard.base} />
      <Cloth id={id} d="M6 104 C8 84 22 72 40 70 L60 70 C78 72 92 84 94 104 Z" fill={SUIT_COLORS.guard.dark} />
      {/* 罩袍与徽 */}
      <path d="M38 72 L62 72 L60 104 L40 104 Z" fill={SUIT_COLORS.guard.base} stroke="#3a0806" strokeWidth={0.5} />
      <path d="M38 72 L62 72 L60 104 L40 104 Z" fill={`url(#${id}-cs)`} />
      <path d="M50 80 L57 83 L56 92 Q50 97 44 92 L43 83 Z" fill={BRASS.base} stroke={BRASS.deep} strokeWidth={0.5} />
      <path d="M50 81.4 L55.4 83.8 L54.6 91.4 Q50 95 45.4 91.4 L44.6 83.8 Z" fill="none" stroke={BRASS.hi} strokeWidth={0.4} />
      <path d="M47.5 91 L47.5 85 L49 85 L49 87 L51 87 L51 85 L52.5 85 L52.5 91 Z" fill={SUIT_COLORS.guard.dark} />
      {/* 肩甲 */}
      {[1, -1].map((s) => (
        <g key={s} transform={s === -1 ? 'translate(100 0) scale(-1 1)' : undefined}>
          <path d="M10 92 C10 78 22 70 36 72 L38 86 C28 84 18 88 10 92 Z" fill={steel} stroke={steelDark} strokeWidth={0.5} />
          <path d="M13 86 C16 80 24 76 34 76" fill="none" stroke="#fff" strokeWidth={0.8} opacity={0.55} />
          <path d="M11 92 C18 88 28 85 38 86" fill="none" stroke={steelDark} strokeWidth={0.6} />
          <circle cx={24} cy={78} r={0.9} fill="#e8ecf4" />
          <circle cx={30} cy={76} r={0.9} fill="#e8ecf4" />
        </g>
      ))}
      <Neck skin={skin} top={54} bottom={70} w={6.8} />
      <Head id={id} skin={skin} cy={47} rx={12.4} ry={14.6} chin={0.62} blush={null} />
      <Eyes id={id} y={48} dx={5.2} iris="#3a2a1a" skin={skin} lid={0.15} />
      <Brows y={43.4} dx={5.2} tilt={1.4} color="#2a140a" w={1.5} />
      <Nose y={48.4} skin={skin} len={5} />
      <path d="M45.6 57 L54.4 57" stroke="#4a1a10" strokeWidth={1.1} strokeLinecap="round" />
      <path d="M58 50 L61.6 55.6" stroke="#8a3a24" strokeWidth={0.8} />
      <path d="M41 58 Q50 62 59 58" fill="none" stroke="#5a2a14" strokeWidth={0.5} opacity={0.35} />
      {/* 头盔 */}
      <path d="M33.6 50 Q31 22 50 19 Q69 22 66.4 50 L62 50 L62 41 Q50 37 38 41 L38 50 Z" fill={steel} stroke={steelDark} strokeWidth={0.6} />
      <path d="M36 40 Q36 26 46 22" fill="none" stroke="#fff" strokeWidth={1.2} opacity={0.5} />
      <path d="M62 44 Q64 30 56 23" fill="none" stroke={steelDark} strokeWidth={1.2} opacity={0.6} />
      <path d="M48.6 38 L51.4 38 L51 52 L49 52 Z" fill={steelDark} />
      <path d="M38 41 Q50 37 62 41" fill="none" stroke={BRASS.light} strokeWidth={1.2} />
      {[40, 44, 56, 60].map((x) => (
        <circle key={x} cx={x} cy={40.4 - (x === 44 || x === 56 ? 0.8 : 0)} r={0.6} fill={BRASS.hi} />
      ))}
      {/* 盔缨 */}
      <path d="M40 23 C40 10 54 4 68 8 C62 10 58 14 58 20 Q48 18 40 23 Z" fill={SUIT_COLORS.guard.base} stroke="#3a0806" strokeWidth={0.5} />
      <path d="M44 18 C46 12 54 8 62 9 M46 21 C50 16 56 14 60 14" fill="none" stroke={SUIT_COLORS.guard.light} strokeWidth={0.6} />
      <path d="M68 8 C70 10 72 14 70 18" fill="none" stroke={SUIT_COLORS.guard.base} strokeWidth={1.4} strokeLinecap="round" />
    </g>
  );
}

const FIGURES: Record<RoleId, (id: string) => ReactNode> = {
  mistwalker: (id) => <Mistwalker id={id} />,
  broker: (id) => <Broker id={id} />,
  cartographer: (id) => <Cartographer id={id} />,
  harbormaster: (id) => <Harbormaster id={id} />,
  oracle: (id) => <Oracle id={id} />,
  scholar: (id) => <Scholar id={id} />,
  engineer: (id) => <Engineer id={id} />,
  warden: (id) => <Warden id={id} />,
};

/** 统一光照：脸部径向光、布料斜向光、轮廓光与核心阴影滤镜。 */
function LightDefs({ id, rim }: { id: string; rim: string }) {
  return (
    <>
      <radialGradient id={`${id}-fs`} cx="34%" cy="28%" r="85%">
        <stop offset="0" stopColor="#fff4e0" stopOpacity={0.32} />
        <stop offset="0.42" stopColor="#fff4e0" stopOpacity={0} />
        <stop offset="0.75" stopColor="#3a1408" stopOpacity={0.18} />
        <stop offset="1" stopColor="#2a0a06" stopOpacity={0.5} />
      </radialGradient>
      <linearGradient id={`${id}-cs`} x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity={0.18} />
        <stop offset="0.45" stopColor="#fff" stopOpacity={0} />
        <stop offset="1" stopColor="#000" stopOpacity={0.45} />
      </linearGradient>
      <filter id={`${id}-rim`} x="-10%" y="-10%" width="120%" height="120%">
        <feOffset in="SourceAlpha" dx={-1.6} dy={0.6} result="o1" />
        <feComposite in="SourceAlpha" in2="o1" operator="out" result="e1" />
        <feGaussianBlur in="e1" stdDeviation={0.45} result="e1b" />
        <feFlood floodColor={rim} floodOpacity={0.9} />
        <feComposite in2="e1b" operator="in" />
        <feComposite in2="SourceAlpha" operator="in" result="rimc" />
        <feOffset in="SourceAlpha" dx={-7} dy={-3} result="o2" />
        <feComposite in="SourceAlpha" in2="o2" operator="out" result="e2" />
        <feGaussianBlur in="e2" stdDeviation={2.6} result="e2b" />
        <feFlood floodColor="#0a0618" floodOpacity={0.5} />
        <feComposite in2="e2b" operator="in" />
        <feComposite in2="SourceAlpha" operator="in" result="shade" />
        <feMerge>
          <feMergeNode in="SourceGraphic" />
          <feMergeNode in="shade" />
          <feMergeNode in="rimc" />
        </feMerge>
      </filter>
      <filter id={`${id}-desat`}>
        <feColorMatrix type="matrix" values="0.26 0.5 0.1 0 0.04  0.22 0.46 0.1 0 0.02  0.3 0.5 0.2 0 0.1  0 0 0 1 0" />
      </filter>
    </>
  );
}

/** 雾封叠层：紫色流雾（噪声纹理 + 雾团 + 缠绕雾带），可用于肖像或其他区域。 */
export function FogOverlay({ id, width = 100, height = 100, animated = true }: { id: string; width?: number; height?: number; animated?: boolean }) {
  const f = `${id}-fogov`;
  const sx = width / 100;
  const sy = height / 100;
  return (
    <g className={animated ? 'dp-fog-anim' : undefined}>
      <style>{`.dp-fog-anim .dp-fog-w1{animation:dp-fog-a 9s ease-in-out infinite alternate}.dp-fog-anim .dp-fog-w2{animation:dp-fog-b 12s ease-in-out infinite alternate}@keyframes dp-fog-a{from{transform:translateX(-6px)}to{transform:translateX(6px)}}@keyframes dp-fog-b{from{transform:translateX(5px)}to{transform:translateX(-7px)}}@media (prefers-reduced-motion: reduce){.dp-fog-anim .dp-fog-w1,.dp-fog-anim .dp-fog-w2{animation:none!important}}`}</style>
      <defs>
        <filter id={`${f}-tex`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency={`${(0.028 / sx).toFixed(4)} ${(0.05 / sy).toFixed(4)}`} numOctaves={4} seed={17} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.84  0 0 0 0 0.76  0 0 0 0 1  2 0 0 0 -0.9" result="m" />
          <feComposite in="m" in2="SourceGraphic" operator="in" />
        </filter>
        <linearGradient id={`${f}-v`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.35} />
          <stop offset="0.45" stopColor="#fff" stopOpacity={0.3} />
          <stop offset="1" stopColor="#fff" stopOpacity={0.9} />
        </linearGradient>
        <radialGradient id={`${f}-puff`}>
          <stop offset="0" stopColor={FOG.light} stopOpacity={0.55} />
          <stop offset="0.6" stopColor={FOG.base} stopOpacity={0.25} />
          <stop offset="1" stopColor={FOG.base} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${f}-edge`} cx="50%" cy="50%" r="70%">
          <stop offset="0.5" stopColor={FOG.dark} stopOpacity={0} />
          <stop offset="1" stopColor={FOG.dark} stopOpacity={0.75} />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={width} height={height} fill={FOG.mid} opacity={0.22} style={{ mixBlendMode: 'color' }} />
      <rect x={0} y={0} width={width} height={height} fill={FOG.dark} opacity={0.18} />
      <rect x={0} y={0} width={width} height={height} fill={`url(#${f}-v)`} filter={`url(#${f}-tex)`} />
      <g transform={`scale(${sx} ${sy})`}>
        <g className="dp-fog-w1">
          <ellipse cx={16} cy={26} rx={24} ry={8} fill={`url(#${f}-puff)`} />
          <ellipse cx={74} cy={78} rx={40} ry={14} fill={`url(#${f}-puff)`} />
          <path d="M-4 64 C14 56 26 68 40 62 C52 57 60 66 70 62" fill="none" stroke="#f4eeff" strokeWidth={1.6} strokeLinecap="round" opacity={0.65} />
        </g>
        <g className="dp-fog-w2">
          <ellipse cx={88} cy={36} rx={20} ry={8} fill={`url(#${f}-puff)`} />
          <ellipse cx={28} cy={88} rx={42} ry={14} fill={`url(#${f}-puff)`} />
          <path d="M30 70 C42 64 56 74 72 68 C80 65 90 68 104 64" fill="none" stroke="#f4eeff" strokeWidth={2} strokeLinecap="round" opacity={0.7} />
          <path d="M-4 86 C10 80 22 90 38 84" fill="none" stroke={FOG.light} strokeWidth={1.4} strokeLinecap="round" opacity={0.6} />
        </g>
      </g>
      <rect x={0} y={0} width={width} height={height} fill={`url(#${f}-edge)`} />
    </g>
  );
}

export function RolePortrait({ role, size = 96, silenced = false, className, title, variant = 'badge', showLabel = true, animated = true }: RolePortraitProps) {
  const id = useSvgId(`rp-${role}`);
  const meta = ROLE_ART_META[role];
  const label = title ?? `${meta.name}${silenced ? '（雾封）' : ''}`;
  if (variant === 'card') {
    const h = typeof size === 'number' ? size * 1.4 : undefined;
    return (
      <svg viewBox="0 0 100 140" width={size} height={h} className={className} role="img" aria-label={label}>
        <defs>
          <LightDefs id={id} rim={meta.rim} />
          <clipPath id={`${id}-clip`}>
            <rect x={3} y={3} width={94} height={134} rx={5} />
          </clipPath>
          <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={BRASS.hi} />
            <stop offset="0.3" stopColor={BRASS.base} />
            <stop offset="0.55" stopColor={BRASS.dark} />
            <stop offset="0.75" stopColor={BRASS.light} />
            <stop offset="1" stopColor={BRASS.deep} />
          </linearGradient>
          <linearGradient id={`${id}-plate`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1a1430" stopOpacity={0} />
            <stop offset="0.35" stopColor="#0a0818" stopOpacity={0.85} />
            <stop offset="1" stopColor="#05040c" stopOpacity={0.95} />
          </linearGradient>
          <radialGradient id={`${id}-vig`} cx="50%" cy="45%" r="75%">
            <stop offset="0.6" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.5} />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={100} height={140} rx={7} fill={`url(#${id}-brass)`} />
        <g clipPath={`url(#${id}-clip)`}>
          <g filter={silenced ? `url(#${id}-desat)` : undefined}>
            {SCENES[role](id)}
            <g transform="translate(-7.5 8) scale(1.15)" filter={`url(#${id}-rim)`}>
              {FIGURES[role](id)}
            </g>
          </g>
          <rect x={0} y={0} width={100} height={140} fill={`url(#${id}-vig)`} />
          {silenced && <FogOverlay id={id} width={100} height={140} animated={animated} />}
          {showLabel && (
            <g>
              <rect x={0} y={108} width={100} height={32} fill={`url(#${id}-plate)`} />
              <path d="M14 121 L86 121" stroke={BRASS.base} strokeWidth={0.4} opacity={0.6} />
              <text x={50} y={128.6} textAnchor="middle" fontSize={10} fontWeight={800} fontFamily={SERIF_FONT} fill={BRASS.light} letterSpacing={2} stroke="#05040c" strokeWidth={1.4} paintOrder="stroke">
                {meta.name}
              </text>
              <text x={50} y={134.6} textAnchor="middle" fontSize={3.8} fontFamily={NUM_FONT} fill={meta.accent} letterSpacing={1.6}>
                {meta.nameEn.toUpperCase()}
              </text>
            </g>
          )}
          {silenced && showLabel && (
            <g transform="translate(50 18)">
              <rect x={-17} y={-5.4} width={34} height={10} rx={2} fill={FOG.dark} stroke={FOG.light} strokeWidth={0.5} opacity={0.92} />
              <text y={2.6} textAnchor="middle" fontSize={6.4} fontWeight={800} fontFamily={SERIF_FONT} fill={FOG.light} letterSpacing={2}>
                雾封
              </text>
            </g>
          )}
        </g>
        <rect x={3} y={3} width={94} height={134} rx={5} fill="none" stroke={BRASS.deep} strokeWidth={0.8} />
        <rect x={1.2} y={1.2} width={97.6} height={137.6} rx={6.4} fill="none" stroke="#fff" strokeWidth={0.4} opacity={0.35} />
        {showLabel && (
          <g transform="translate(13 13)">
            <circle r={8.4} fill="#000" opacity={0.4} transform="translate(0.4 0.8)" />
            <circle r={8.4} fill={`url(#${id}-brass)`} />
            <circle r={6.6} fill={silenced ? FOG.dark : INK.indigo} stroke={BRASS.deep} strokeWidth={0.5} />
            <text y={3.6} textAnchor="middle" fontSize={10} fontWeight={700} fontFamily={NUM_FONT} fill={BRASS.light}>
              {meta.order}
            </text>
          </g>
        )}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} role="img" aria-label={label}>
      <defs>
        <LightDefs id={id} rim={meta.rim} />
        <clipPath id={`${id}-clip`}>
          <circle cx={50} cy={50} r={45} />
        </clipPath>
        <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={BRASS.hi} />
          <stop offset="0.35" stopColor={BRASS.light} />
          <stop offset="0.6" stopColor={BRASS.base} />
          <stop offset="1" stopColor={BRASS.dark} />
        </linearGradient>
        <radialGradient id={`${id}-vig`} cx="50%" cy="45%" r="55%">
          <stop offset="0.7" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.55} />
        </radialGradient>
      </defs>
      <circle cx={50} cy={50} r={50} fill={`url(#${id}-brass)`} />
      <g clipPath={`url(#${id}-clip)`}>
        <g filter={silenced ? `url(#${id}-desat)` : undefined}>
          <g transform="translate(0 -14)">{SCENES[role](id)}</g>
          <g transform="translate(50 52) scale(1.2) translate(-50 -44)" filter={`url(#${id}-rim)`}>
            {FIGURES[role](id)}
          </g>
        </g>
        <circle cx={50} cy={50} r={45} fill={`url(#${id}-vig)`} />
        {silenced && <FogOverlay id={id} animated={animated} />}
      </g>
      <circle cx={50} cy={50} r={45} fill="none" stroke={silenced ? FOG.light : BRASS.deep} strokeWidth={silenced ? 1.2 : 1} />
      <circle cx={50} cy={50} r={49.2} fill="none" stroke={BRASS.deep} strokeWidth={0.8} />
      <path d="M12 34 A40 40 0 0 1 40 9" fill="none" stroke="#fff" strokeWidth={1.2} strokeLinecap="round" opacity={0.4} />
    </svg>
  );
}
