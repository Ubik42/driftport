// 通用图标：金币、金币堆、手牌、潮汐钥匙、持钥标记、掮客印记、议席、雾、颜色徽、钟序徽。
import type { ReactNode } from 'react';
import type { Suit } from '../engine/types';
import { BRASS, FOG, GOLD, INK, MIST, NUM_FONT, SUIT_COLORS, useSvgId, type SizeProp } from './palette';

export interface IconProps {
  size?: SizeProp;
  className?: string;
  title?: string;
}

function Icon({ size = 24, className, title, children, viewBox = '0 0 32 32' }: IconProps & { children: ReactNode; viewBox?: string }) {
  return (
    <svg viewBox={viewBox} width={size} height={size} className={className} role="img" aria-label={title} aria-hidden={title ? undefined : true} style={{ overflow: 'visible' }}>
      {title && <title>{title}</title>}
      {children}
    </svg>
  );
}

/** 金币正面的帆形压印（以 0,0 为中心，约 ±7）。 */
function SailMark({ fill }: { fill: string }) {
  return (
    <g fill={fill}>
      <path d="M0.6 -7 L0.6 4.2 L-0.6 4.2 L-0.6 -7 Z" />
      <path d="M1.4 -6 L6 2.4 L1.4 2.4 Z" />
      <path d="M-1.4 -4.2 L-5.2 2.4 L-1.4 2.4 Z" />
      <path d="M-6.4 4.2 L6.4 4.2 L4.4 7 L-4.4 7 Z" />
    </g>
  );
}

/** 立体金币形状（需配合 CoinDefs 使用同一 id）：正面压印 + 侧边齿纹。cx/cy/r 为正面椭圆中心与半径。 */
export function CoinShape({ id, cx, cy, r, tilt = 0.9, thick = 2.4 }: { id: string; cx: number; cy: number; r: number; tilt?: number; thick?: number }) {
  const ry = r * tilt;
  const ticks = Array.from({ length: 13 }, (_, i) => -r + ((i + 0.5) / 13) * 2 * r);
  const s = r / 13;
  return (
    <g>
      {/* 侧边 */}
      <path d={`M${cx - r} ${cy} L${cx - r} ${cy + thick} A${r} ${ry} 0 0 0 ${cx + r} ${cy + thick} L${cx + r} ${cy} Z`} fill={`url(#${id}-edge)`} />
      <g stroke={GOLD.dark} strokeWidth={0.45 * s} opacity={0.75}>
        {ticks.map((x) => {
          const k = Math.sqrt(Math.max(0, 1 - (x * x) / (r * r)));
          const y = cy + ry * k;
          return <line key={x} x1={cx + x} y1={y + 0.2} x2={cx + x} y2={y + thick - 0.2} />;
        })}
      </g>
      {/* 正面 */}
      <ellipse cx={cx} cy={cy} rx={r} ry={ry} fill={`url(#${id}-face)`} />
      <ellipse cx={cx} cy={cy} rx={r - 0.6 * s} ry={ry - 0.6 * s} fill="none" stroke={`url(#${id}-rim)`} strokeWidth={1.6 * s} />
      <ellipse cx={cx} cy={cy} rx={r * 0.72} ry={ry * 0.72} fill="none" stroke={GOLD.dark} strokeWidth={0.5 * s} opacity={0.6} />
      <ellipse cx={cx} cy={cy} rx={r * 0.72} ry={ry * 0.72} fill="none" stroke={BRASS.hi} strokeWidth={0.4 * s} opacity={0.6} transform={`translate(${0.4 * s} ${0.5 * s})`} />
      <g transform={`translate(${cx} ${cy}) scale(${s} ${s * tilt})`}>
        <g transform="translate(0.7 0.8)">
          <SailMark fill={BRASS.hi} />
        </g>
        <g opacity={0.9}>
          <SailMark fill={GOLD.dark} />
        </g>
      </g>
      {/* 高光 */}
      <path d={`M${cx - r * 0.72} ${cy - ry * 0.35} A${r * 0.8} ${ry * 0.8} 0 0 1 ${cx - r * 0.1} ${cy - ry * 0.82}`} fill="none" stroke="#fff" strokeWidth={0.9 * s} strokeLinecap="round" opacity={0.55} />
    </g>
  );
}

/** 金币渐变定义，放在 <defs> 内。 */
export function CoinDefs({ id }: { id: string }) {
  return (
    <>
      <radialGradient id={`${id}-face`} cx="36%" cy="30%" r="78%">
        <stop offset="0" stopColor="#fff2c4" />
        <stop offset="0.35" stopColor={GOLD.light} />
        <stop offset="0.75" stopColor={GOLD.base} />
        <stop offset="1" stopColor="#a87a2c" />
      </radialGradient>
      <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stopColor={BRASS.hi} />
        <stop offset="0.5" stopColor={GOLD.base} />
        <stop offset="1" stopColor={GOLD.dark} />
      </linearGradient>
      <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#7a5418" />
        <stop offset="0.3" stopColor="#c9962f" />
        <stop offset="0.55" stopColor="#8c6420" />
        <stop offset="1" stopColor="#5a3c10" />
      </linearGradient>
    </>
  );
}

/** 金币（Gilt）：立体金币，正面帆形压印，侧边齿纹。 */
export function GoldIcon(props: IconProps) {
  const id = useSvgId('gold');
  return (
    <Icon {...props}>
      <defs>
        <CoinDefs id={id} />
      </defs>
      <ellipse cx={16} cy={28.4} rx={12} ry={2.4} fill="#000" opacity={0.28} />
      <CoinShape id={id} cx={16} cy={14.6} r={13} tilt={0.9} thick={2.8} />
      <path d="M23.6 5.2 L24.2 7 L26 7.6 L24.2 8.2 L23.6 10 L23 8.2 L21.2 7.6 L23 7 Z" fill="#fff" opacity={0.9} />
    </Icon>
  );
}

/** 金币堆：count 枚（1–8 可见），顶面压印。 */
export function CoinStack({ count = 4, ...props }: IconProps & { count?: number }) {
  const id = useSvgId('cstack');
  const n = Math.max(1, Math.min(8, Math.round(count)));
  const rnd = (i: number) => ((i * 7919) % 13) / 13 - 0.5;
  return (
    <Icon {...props} viewBox="0 0 32 32">
      <defs>
        <CoinDefs id={id} />
      </defs>
      <ellipse cx={16} cy={29} rx={12} ry={2.2} fill="#000" opacity={0.3} />
      {Array.from({ length: n }, (_, i) => {
        const y = 24.4 - i * 2.7;
        return <CoinShape key={i} id={id} cx={16 + rnd(i) * 1.6} cy={y} r={10.5} tilt={0.42} thick={2.5} />;
      })}
    </Icon>
  );
}

/** 手牌：两张扇开的牌背。 */
export function CardIcon(props: IconProps) {
  const id = useSvgId('card');
  const back = (x: number, y: number, rot: number, k: string) => (
    <g key={k} transform={`rotate(${rot} ${x + 7.5} ${y + 21})`}>
      <rect x={x} y={y} width={15} height={21} rx={2} fill={`url(#${id}-b)`} stroke={`url(#${id}-r)`} strokeWidth={1.3} />
      <rect x={x + 2} y={y + 2} width={11} height={17} rx={1} fill="none" stroke={BRASS.dark} strokeWidth={0.6} />
      <circle cx={x + 7.5} cy={y + 10.5} r={3.6} fill="none" stroke={BRASS.base} strokeWidth={0.7} />
      <path d={`M${x + 7.5} ${y + 6.4} L${x + 8.5} ${y + 10.5} L${x + 7.5} ${y + 14.6} L${x + 6.5} ${y + 10.5} Z`} fill={BRASS.light} />
      <path d={`M${x + 1.2} ${y + 1.6} L${x + 13.4} ${y + 1.6}`} stroke="#fff" strokeWidth={0.5} opacity={0.4} />
    </g>
  );
  return (
    <Icon {...props}>
      <defs>
        <linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={INK.haze} />
          <stop offset="1" stopColor={INK.deep} />
        </linearGradient>
        <linearGradient id={`${id}-r`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={BRASS.light} />
          <stop offset="1" stopColor={BRASS.dark} />
        </linearGradient>
      </defs>
      <ellipse cx={17} cy={29.4} rx={11} ry={1.6} fill="#000" opacity={0.25} />
      {back(5, 6, -14, 'a')}
      {back(11, 5, 8, 'b')}
    </Icon>
  );
}

function BrassGrad({ id, vertical = true }: { id: string; vertical?: boolean }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={vertical ? 0 : 1} y2={vertical ? 1 : 0}>
      <stop offset="0" stopColor={BRASS.hi} />
      <stop offset="0.35" stopColor={BRASS.light} />
      <stop offset="0.6" stopColor={BRASS.base} />
      <stop offset="1" stopColor={BRASS.dark} />
    </linearGradient>
  );
}

/** 潮汐钥匙本体（钥柄中心 0,0，竖向，长约 26）。 */
function TideKey({ g, enamel = INK.indigo }: { g: string; enamel?: string }) {
  return (
    <g>
      {/* 钥柄：外环 + 浪纹珐琅 */}
      <circle cx={0} cy={0} r={6.4} fill={`url(#${g})`} stroke={BRASS.dark} strokeWidth={0.6} />
      <circle cx={0} cy={0} r={4.3} fill={enamel} stroke={BRASS.deep} strokeWidth={0.5} />
      <path d="M-3.4 0.6 Q-1.7 -1.4 0 0.6 T3.4 0.6" fill="none" stroke={BRASS.light} strokeWidth={1} strokeLinecap="round" />
      <path d="M-2.8 2.6 Q-1.4 1.2 0 2.6 T2.8 2.6" fill="none" stroke={MIST.base} strokeWidth={0.7} strokeLinecap="round" opacity={0.7} />
      <circle cx={0} cy={-2.2} r={0.8} fill={BRASS.hi} />
      {/* 颈环与杆 */}
      <rect x={-2.6} y={6} width={5.2} height={1.8} rx={0.6} fill={`url(#${g})`} stroke={BRASS.dark} strokeWidth={0.4} />
      <rect x={-1.3} y={7.6} width={2.6} height={14.6} fill={`url(#${g})`} stroke={BRASS.dark} strokeWidth={0.4} />
      <path d="M-0.6 8 L-0.6 21.6" stroke={BRASS.hi} strokeWidth={0.5} opacity={0.8} />
      {/* 浪形齿 */}
      <path d="M1.3 15 L4.4 15 Q5.6 16 4.4 17 L3.2 17 Q4.4 18 3.2 19 L4.6 19 Q5.6 20.4 4.4 21.6 L1.3 21.6 Z" fill={`url(#${g})`} stroke={BRASS.dark} strokeWidth={0.4} />
      <circle cx={0} cy={23.2} r={1.5} fill={`url(#${g})`} stroke={BRASS.dark} strokeWidth={0.4} />
    </g>
  );
}

/** 潮汐钥匙：浪纹珐琅钥柄、浪形钥齿。 */
export function KeyIcon(props: IconProps) {
  const id = useSvgId('key');
  return (
    <Icon {...props}>
      <defs>
        <BrassGrad id={`${id}-g`} vertical={false} />
      </defs>
      <g transform="translate(10.6 8.4) rotate(-40)">
        <g transform="translate(0.8 1)" opacity={0.3}>
          <circle r={6.4} fill="#000" />
          <rect x={-1.3} y={7} width={2.6} height={16} fill="#000" />
        </g>
        <TideKey g={`${id}-g`} />
      </g>
    </Icon>
  );
}

/** 持钥标记：黄铜徽章底上的潮汐钥匙与小冠，用于标识本轮首选者。 */
export function CrownKey(props: IconProps) {
  const id = useSvgId('ckey');
  return (
    <Icon {...props}>
      <defs>
        <BrassGrad id={`${id}-g`} />
        <BrassGrad id={`${id}-k`} vertical={false} />
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor={GOLD.light} stopOpacity={0.55} />
          <stop offset="1" stopColor={GOLD.light} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}-face`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor={INK.mid} />
          <stop offset="1" stopColor={INK.night} />
        </radialGradient>
      </defs>
      <circle cx={16} cy={17} r={16} fill={`url(#${id}-glow)`} />
      <circle cx={16} cy={17.6} r={12.6} fill="#000" opacity={0.3} />
      <circle cx={16} cy={17} r={12.4} fill={`url(#${id}-g)`} />
      <circle cx={16} cy={17} r={10.2} fill={`url(#${id}-face)`} stroke={BRASS.deep} strokeWidth={0.6} />
      {Array.from({ length: 16 }, (_, i) => (
        <line key={i} x1={16} y1={5.6} x2={16} y2={6.6} stroke={BRASS.dark} strokeWidth={0.5} transform={`rotate(${i * 22.5} 16 17)`} />
      ))}
      <g transform="translate(12.2 12) rotate(-40) scale(0.74)">
        <TideKey g={`${id}-k`} />
      </g>
      {/* 小冠 */}
      <path d="M9.4 6.2 L9.4 1.6 L12.2 3.8 L16 0.4 L19.8 3.8 L22.6 1.6 L22.6 6.2 Z" fill={`url(#${id}-g)`} stroke={BRASS.dark} strokeWidth={0.6} strokeLinejoin="round" />
      <rect x={9} y={5.6} width={14} height={2} rx={0.6} fill={`url(#${id}-g)`} stroke={BRASS.dark} strokeWidth={0.5} />
      <circle cx={16} cy={3.4} r={1} fill={SUIT_COLORS.guard.base} stroke={BRASS.hi} strokeWidth={0.3} />
      <circle cx={12.4} cy={6.6} r={0.5} fill={SUIT_COLORS.academy.light} />
      <circle cx={19.6} cy={6.6} r={0.5} fill={SUIT_COLORS.shrine.light} />
    </Icon>
  );
}

/** 掮客点名印记：洋红火漆，压印"天平与眼"。 */
export function SealIcon({ color = '#b8336e', ...props }: IconProps & { color?: string }) {
  const id = useSvgId('seal');
  const blob = 'M16 2.6 C19 2 21.4 3.6 23.6 4.4 C26.6 5.4 29 8 29 11.4 C29.8 14 30.2 17 29 19.6 C28.4 23 26 25.6 23 27.2 C20.4 29 17.4 29.8 14.6 29.2 C11.2 29.4 8 27.4 6 25 C3.6 22.6 2.4 19.4 2.8 16.2 C2.4 13 3.4 9.6 5.8 7.4 C8.4 4.4 12 2.8 16 2.6 Z';
  return (
    <Icon {...props}>
      <defs>
        <radialGradient id={`${id}-w`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#ff9cc4" />
          <stop offset="0.35" stopColor={color} />
          <stop offset="1" stopColor="#4a0a26" />
        </radialGradient>
        <radialGradient id={`${id}-in`} cx="60%" cy="65%" r="70%">
          <stop offset="0" stopColor="#ff8ab8" stopOpacity={0.4} />
          <stop offset="1" stopColor="#3a0620" stopOpacity={0.5} />
        </radialGradient>
      </defs>
      <ellipse cx={16.6} cy={29.4} rx={11} ry={2} fill="#000" opacity={0.3} />
      <path d={blob} fill={`url(#${id}-w)`} />
      <circle cx={16} cy={16} r={9.4} fill={`url(#${id}-in)`} />
      <circle cx={16} cy={16} r={9.4} fill="none" stroke="#3a0620" strokeWidth={0.8} opacity={0.7} />
      <circle cx={16.4} cy={16.5} r={9.4} fill="none" stroke="#ffb3d2" strokeWidth={0.5} opacity={0.6} />
      {/* 压印：天平与眼 */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke="#ffc2dc" strokeWidth={1} opacity={0.55} transform="translate(0.4 0.5)">
          <path d="M16 9.4 L16 21 M11 12 L21 12 M11 12 L9.4 16 L12.6 16 Z M21 12 L19.4 16 L22.6 16 Z M13 21.4 L19 21.4" />
        </g>
        <g stroke="#3a0620" strokeWidth={1.1}>
          <path d="M16 9.4 L16 21 M11 12 L21 12 M11 12 L9.4 16 L12.6 16 Z M21 12 L19.4 16 L22.6 16 Z M13 21.4 L19 21.4" />
        </g>
      </g>
      <path d="M13.8 17.4 Q16 15.4 18.2 17.4 Q16 19.2 13.8 17.4 Z" fill="#3a0620" />
      <circle cx={16} cy={17.4} r={0.8} fill="#ffc2dc" />
      <path d="M8.6 7.6 Q11 5.4 14 5" stroke="#fff" strokeWidth={1} strokeLinecap="round" opacity={0.55} fill="none" />
    </Icon>
  );
}

/** 议会席位：高背椅与冠。 */
export function CrownSeatIcon(props: IconProps) {
  const id = useSvgId('seat');
  return (
    <Icon {...props}>
      <defs>
        <BrassGrad id={`${id}-g`} />
        <linearGradient id={`${id}-v`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5a1a14" />
          <stop offset="0.45" stopColor={SUIT_COLORS.guard.base} />
          <stop offset="1" stopColor="#4a120e" />
        </linearGradient>
      </defs>
      <ellipse cx={16} cy={29.6} rx={11} ry={1.6} fill="#000" opacity={0.3} />
      <path d="M8 29 L8 14 Q8 8.6 16 8.6 Q24 8.6 24 14 L24 29" fill={`url(#${id}-v)`} stroke={`url(#${id}-g)`} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M11 12.6 Q16 10.6 21 12.6 L21 18 L11 18 Z" fill="none" stroke={BRASS.base} strokeWidth={0.6} opacity={0.7} />
      <rect x={5.6} y={18.6} width={20.8} height={4.6} rx={1.2} fill="#3a2418" stroke={`url(#${id}-g)`} strokeWidth={1.2} />
      <path d="M8 23.4 L8 29.4 M24 23.4 L24 29.4" stroke={`url(#${id}-g)`} strokeWidth={2.2} strokeLinecap="round" />
      <path d="M10 8 L10 2.6 L13 5.2 L16 1.4 L19 5.2 L22 2.6 L22 8 Z" fill={`url(#${id}-g)`} stroke={BRASS.dark} strokeWidth={0.6} strokeLinejoin="round" />
      <circle cx={16} cy={14.6} r={1.6} fill={BRASS.hi} />
    </Icon>
  );
}

/** 雾：紫灰云团与流动雾带。 */
export function FogIcon(props: IconProps) {
  const id = useSvgId('fog');
  return (
    <Icon {...props}>
      <defs>
        <linearGradient id={`${id}-c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={FOG.light} />
          <stop offset="1" stopColor={FOG.base} />
        </linearGradient>
      </defs>
      <path d="M5.4 18 a4.4 4.4 0 0 1 4.6 -5.6 a6.4 6.4 0 0 1 12 -1.4 a4.8 4.8 0 0 1 4.8 7 Z" fill={`url(#${id}-c)`} stroke="#fff" strokeOpacity={0.7} strokeWidth={0.8} strokeLinejoin="round" />
      <path d="M10.4 12.6 a6.4 6.4 0 0 1 6 -4.6" fill="none" stroke="#fff" strokeWidth={1.1} strokeLinecap="round" opacity={0.8} />
      <g fill="none" strokeLinecap="round">
        <path d="M3.6 22 Q8.6 19.8 13.6 22 T23.6 22" stroke={FOG.light} strokeWidth={2.1} />
        <path d="M8 26.6 Q13 24.4 18 26.6 T28 26.6" stroke={FOG.base} strokeWidth={1.8} opacity={0.85} />
      </g>
    </Icon>
  );
}

const SUIT_GLYPH: Record<Suit, ReactNode> = {
  // 商埠：天平
  trade: (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 8.6 L16 22.4 M10 11.4 L22 11.4 M10 11.4 L8 16.6 L12 16.6 Z M22 11.4 L20 16.6 L24 16.6 Z M12.6 22.6 L19.4 22.6" stroke="#fff" strokeWidth={1.5} />
      <path d="M8 16.6 Q10 18.6 12 16.6 M20 16.6 Q22 18.6 24 16.6" stroke="#fff" strokeWidth={1.3} />
      <circle cx={16} cy={8.4} r={1.4} fill="#fff" />
    </g>
  ),
  // 风祠：旋风
  shrine: <path d="M22.4 12.6 C21.4 7.6 12 7.6 10.4 13.8 C9.2 19.4 15 23.2 19.2 20.2 C22.2 17.8 20.2 13.4 16.8 14 C14.4 14.4 14.4 17.6 16.8 17.6" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" />,
  // 星学：新月与星
  academy: (
    <g>
      <path d="M17.6 8.4 A7.8 7.8 0 1 0 23.8 20.6 A6.2 6.2 0 1 1 17.6 8.4 Z" fill="#fff" />
      <path d="M21.6 8.6 L22.4 11 L24.8 11.8 L22.4 12.6 L21.6 15 L20.8 12.6 L18.4 11.8 L20.8 11 Z" fill={GOLD.light} />
    </g>
  ),
  // 卫所：盾
  guard: (
    <g>
      <path d="M10 9 L22 9 L22 15.8 Q22 21.8 16 24.4 Q10 21.8 10 15.8 Z" fill="#fff" strokeLinejoin="round" />
      <path d="M16 10.8 L16 22.6 M11.6 14.8 L20.4 14.8" stroke={SUIT_COLORS.guard.base} strokeWidth={1.8} />
    </g>
  ),
  // 奇观：多面宝石
  marvel: (
    <g strokeLinejoin="round">
      <path d="M9.6 13 L12.8 8.6 L19.2 8.6 L22.4 13 L16 24 Z" fill="#fff" />
      <path d="M9.6 13 L22.4 13 M12.8 8.6 L14.6 13 L16 24 L17.4 13 L19.2 8.6" fill="none" stroke={SUIT_COLORS.marvel.base} strokeWidth={0.9} />
    </g>
  ),
};

/** 颜色符号（白色，32×32 坐标），供卡框等复用。 */
export function SuitGlyph({ suit }: { suit: Suit }) {
  return <>{SUIT_GLYPH[suit]}</>;
}

/** 颜色徽章：黄铜斜面外环 + 珐琅底 + 浮雕符号。 */
export function SuitIcon({ suit, ...props }: IconProps & { suit: Suit }) {
  const c = SUIT_COLORS[suit];
  const id = useSvgId(`suit-${suit}`);
  return (
    <Icon title={props.title ?? c.name} size={props.size} className={props.className}>
      <defs>
        <BrassGrad id={`${id}-g`} />
        <radialGradient id={`${id}-e`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor={c.light} />
          <stop offset="0.55" stopColor={c.base} />
          <stop offset="1" stopColor={c.dark} />
        </radialGradient>
        <filter id={`${id}-ds`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx={0.4} dy={0.8} stdDeviation={0.4} floodColor={c.dark} floodOpacity={0.9} />
        </filter>
      </defs>
      <circle cx={16} cy={16.8} r={14.8} fill="#000" opacity={0.3} />
      <circle cx={16} cy={16} r={14.8} fill={`url(#${id}-g)`} />
      <circle cx={16} cy={16} r={12.4} fill={`url(#${id}-e)`} stroke={BRASS.deep} strokeWidth={0.7} />
      <path d="M6.2 12 A10.6 10.6 0 0 1 20 5.8" fill="none" stroke="#fff" strokeWidth={1.1} strokeLinecap="round" opacity={0.35} />
      <g filter={`url(#${id}-ds)`}>{SUIT_GLYPH[suit]}</g>
    </Icon>
  );
}

/** 钟序徽：黄铜表圈 + 刻度 + 数字；active 时为金色珐琅。 */
export function ClockOrderBadge({ n, size = 28, className, title, active = false }: IconProps & { n: number; active?: boolean }) {
  const id = useSvgId('clk');
  const ticks = Array.from({ length: 8 }, (_, i) => i + 1);
  return (
    <Icon size={size} className={className} title={title ?? `钟序 ${n}`}>
      <defs>
        <BrassGrad id={`${id}-g`} />
        <radialGradient id={`${id}-f`} cx="40%" cy="32%" r="75%">
          {active ? (
            <>
              <stop offset="0" stopColor="#fff2c4" />
              <stop offset="0.5" stopColor={GOLD.light} />
              <stop offset="1" stopColor={GOLD.dark} />
            </>
          ) : (
            <>
              <stop offset="0" stopColor={INK.haze} />
              <stop offset="0.6" stopColor={INK.indigo} />
              <stop offset="1" stopColor={INK.night} />
            </>
          )}
        </radialGradient>
      </defs>
      <circle cx={16} cy={16.7} r={15} fill="#000" opacity={0.35} />
      <circle cx={16} cy={16} r={15} fill={`url(#${id}-g)`} />
      <circle cx={16} cy={16} r={12.6} fill={`url(#${id}-f)`} stroke={BRASS.deep} strokeWidth={0.7} />
      {ticks.map((t) => {
        const a = ((t - 1) / 8) * 2 * Math.PI - Math.PI / 2;
        const on = t === n;
        return <circle key={t} cx={16 + Math.cos(a) * 13.8} cy={16 + Math.sin(a) * 13.8} r={on ? 1.3 : 0.6} fill={on ? (active ? SUIT_COLORS.guard.base : INK.night) : BRASS.deep} />;
      })}
      <path d="M6.4 11.6 A10.4 10.4 0 0 1 19.4 5.8" fill="none" stroke="#fff" strokeWidth={0.9} strokeLinecap="round" opacity={active ? 0.6 : 0.2} />
      <text x={16} y={20.6} textAnchor="middle" fontSize={13.5} fontWeight={700} fontFamily={NUM_FONT} fill={active ? INK.night : BRASS.light} stroke={active ? BRASS.hi : INK.night} strokeWidth={active ? 0.6 : 2.2} paintOrder="stroke">
        {n}
      </text>
    </Icon>
  );
}
