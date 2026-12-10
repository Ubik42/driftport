// 通用图标：金币、手牌、潮汐钥匙、议席、雾、颜色徽、钟序徽。
import type { ReactNode } from 'react';
import type { Suit } from '../engine/types';
import { GOLD, INK, MIST, SUIT_COLORS, useSvgId, type SizeProp } from './palette';

export interface IconProps {
  size?: SizeProp;
  className?: string;
  title?: string;
}

function Icon({ size = 24, className, title, children, viewBox = '0 0 32 32' }: IconProps & { children: ReactNode; viewBox?: string }) {
  return (
    <svg viewBox={viewBox} width={size} height={size} className={className} role="img" aria-label={title} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      {children}
    </svg>
  );
}

/** 金币（Gilt）：帆形压印。 */
export function GoldIcon(props: IconProps) {
  const id = useSvgId('gold');
  return (
    <Icon {...props}>
      <defs>
        <radialGradient id={id} cx="38%" cy="32%" r="70%">
          <stop offset="0" stopColor={GOLD.light} />
          <stop offset="0.6" stopColor={GOLD.base} />
          <stop offset="1" stopColor={GOLD.dark} />
        </radialGradient>
      </defs>
      <circle cx={16} cy={16.8} r={13} fill={GOLD.dark} />
      <circle cx={16} cy={15.6} r={13} fill={`url(#${id})`} stroke={GOLD.dark} strokeWidth={1} />
      <circle cx={16} cy={15.6} r={9.6} fill="none" stroke={GOLD.dark} strokeWidth={1} />
      <path d="M16 7.6 L16 19.4" stroke={GOLD.dark} strokeWidth={1.2} strokeLinecap="round" />
      <path d="M16.8 8.4 L22 17.4 L16.8 17.4 Z" fill={GOLD.dark} />
      <path d="M15.2 10.4 L11 17.4 L15.2 17.4 Z" fill={GOLD.dark} opacity={0.75} />
      <path d="M9.4 19.2 L22.6 19.2 L20.4 22.6 L11.6 22.6 Z" fill={GOLD.dark} />
    </Icon>
  );
}

/** 手牌。 */
export function CardIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x={5} y={6} width={15} height={21} rx={2.2} fill={INK.mid} stroke={GOLD.dark} strokeWidth={1.2} transform="rotate(-12 12 16)" />
      <rect x={11} y={4} width={15} height={21} rx={2.2} fill={INK.indigo} stroke={GOLD.base} strokeWidth={1.4} />
      <rect x={13.4} y={6.4} width={10.2} height={16.2} rx={1} fill="none" stroke={GOLD.dark} strokeWidth={0.8} />
      <path d="M18.5 10 L21 14.5 L18.5 19 L16 14.5 Z" fill={GOLD.base} />
    </Icon>
  );
}

/** 潮汐钥匙：浪纹钥柄。 */
export function KeyIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <g transform="rotate(-40 16 16)">
        <circle cx={16} cy={8} r={6.2} fill={INK.indigo} stroke={GOLD.base} strokeWidth={2} />
        <path d="M12.4 8.6 Q14.2 6.4 16 8.6 T19.6 8.6" fill="none" stroke={GOLD.light} strokeWidth={1.4} strokeLinecap="round" />
        <rect x={14.6} y={14} width={2.8} height={15} rx={1} fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.6} />
        <path d="M17.4 22 L21.4 22 L21.4 24.4 L19.4 24.4 L19.4 26 L17.4 26 Z" fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.6} />
        <rect x={13.6} y={13.4} width={4.8} height={1.8} rx={0.6} fill={GOLD.light} />
      </g>
    </Icon>
  );
}

/** 议会席位：高背椅与冠。 */
export function CrownSeatIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8 29 L8 14 Q8 9 16 9 Q24 9 24 14 L24 29" fill={INK.indigo} stroke={GOLD.base} strokeWidth={1.4} strokeLinejoin="round" />
      <rect x={6} y={19} width={20} height={4.4} rx={1.2} fill={SUIT_COLORS.guard.dark} stroke={GOLD.base} strokeWidth={1.2} />
      <path d="M8 23.4 L8 29 M24 23.4 L24 29" stroke={GOLD.base} strokeWidth={2} strokeLinecap="round" />
      <path d="M10 8 L10 2.6 L13 5.2 L16 1.6 L19 5.2 L22 2.6 L22 8 Z" fill={GOLD.base} stroke={GOLD.light} strokeWidth={0.8} strokeLinejoin="round" />
      <circle cx={16} cy={14.4} r={1.6} fill={GOLD.light} />
    </Icon>
  );
}

/** 雾。 */
export function FogIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 17 a4 4 0 0 1 4.4 -5 a6 6 0 0 1 11.2 -1 a4.4 4.4 0 0 1 4.4 6 Z" fill={MIST.base} stroke={MIST.light} strokeWidth={1} strokeLinejoin="round" />
      <g fill="none" stroke={MIST.light} strokeWidth={2} strokeLinecap="round">
        <path d="M4 21.5 Q9 19.5 14 21.5 T24 21.5" />
        <path d="M8 26 Q13 24 18 26 T28 26" />
      </g>
    </Icon>
  );
}

const SUIT_GLYPH: Record<Suit, ReactNode> = {
  // 商埠：秤与币
  trade: (
    <g>
      <circle cx={16} cy={16} r={6} fill={GOLD.light} stroke={SUIT_COLORS.trade.dark} strokeWidth={1.2} />
      <path d="M16 12.4 L16 19.6 M13.6 14 L18.4 14 M13.6 18 L18.4 18" stroke={SUIT_COLORS.trade.dark} strokeWidth={1.3} strokeLinecap="round" />
    </g>
  ),
  // 风祠：旋风
  shrine: <path d="M22 13 C21 8 12 8 10.6 14 C9.4 19.4 15 23 19 20 C22 17.6 20 13.4 16.6 14 C14.4 14.4 14.4 17.4 16.6 17.4" fill="none" stroke="#fff" strokeWidth={2.1} strokeLinecap="round" />,
  // 星学：星与新月
  academy: (
    <g>
      <path d="M17.6 8.6 A7.6 7.6 0 1 0 23.6 20.4 A6 6 0 1 1 17.6 8.6 Z" fill="#fff" />
      <path d="M21.6 9 L22.4 11.2 L24.6 12 L22.4 12.8 L21.6 15 L20.8 12.8 L18.6 12 L20.8 11.2 Z" fill={GOLD.light} />
    </g>
  ),
  // 卫所：盾
  guard: (
    <g>
      <path d="M10 9.4 L22 9.4 L22 16 Q22 21.6 16 24 Q10 21.6 10 16 Z" fill="#fff" stroke={SUIT_COLORS.guard.dark} strokeWidth={0.8} strokeLinejoin="round" />
      <path d="M16 11 L16 22.4 M11.6 15 L20.4 15" stroke={SUIT_COLORS.guard.base} strokeWidth={1.6} />
    </g>
  ),
  // 奇观：多面宝石
  marvel: (
    <g strokeLinejoin="round">
      <path d="M10 13 L13 9 L19 9 L22 13 L16 23.6 Z" fill="#fff" stroke={SUIT_COLORS.marvel.dark} strokeWidth={0.8} />
      <path d="M10 13 L22 13 M13 9 L14.6 13 L16 23.6 L17.4 13 L19 9" fill="none" stroke={SUIT_COLORS.marvel.base} strokeWidth={0.9} />
    </g>
  ),
};

/** 颜色徽章：彩色圆底 + 白色符号。 */
export function SuitIcon({ suit, ...props }: IconProps & { suit: Suit }) {
  const c = SUIT_COLORS[suit];
  return (
    <Icon title={props.title ?? c.name} size={props.size} className={props.className}>
      <circle cx={16} cy={16} r={14} fill={c.base} stroke={GOLD.base} strokeWidth={1.6} />
      <circle cx={16} cy={16} r={11.6} fill="none" stroke={c.light} strokeWidth={0.7} opacity={0.8} />
      {SUIT_GLYPH[suit]}
    </Icon>
  );
}

/** 钟序徽：表盘刻度 + 指针 + 数字。 */
export function ClockOrderBadge({ n, size = 28, className, title, active = false }: IconProps & { n: number; active?: boolean }) {
  const ticks = Array.from({ length: 8 }, (_, i) => i + 1);
  return (
    <Icon size={size} className={className} title={title ?? `钟序 ${n}`}>
      <circle cx={16} cy={16} r={14.6} fill={active ? GOLD.base : INK.indigo} stroke={GOLD.base} strokeWidth={1.4} />
      {ticks.map((t) => {
        const a = ((t - 1) / 8) * 2 * Math.PI - Math.PI / 2;
        const on = t === n;
        return <circle key={t} cx={16 + Math.cos(a) * 11.8} cy={16 + Math.sin(a) * 11.8} r={on ? 1.8 : 0.9} fill={on ? (active ? INK.night : GOLD.light) : active ? GOLD.dark : GOLD.dark} />;
      })}
      <text x={16} y={20.4} textAnchor="middle" fontSize={13} fontWeight={700} fontFamily="Georgia,'Times New Roman',serif" fill={active ? INK.night : GOLD.light} stroke={active ? 'none' : INK.indigo} strokeWidth={2.5} paintOrder="stroke">
        {n}
      </text>
    </Icon>
  );
}
