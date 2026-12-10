// 实体卡牌框：黄铜细边、压印色条、切面费用宝石、名称缎带、羊皮纸文字区；奇观卡金箔边与微光。另含卡背。
import type { CSSProperties, ReactNode } from 'react';
import type { Suit } from '../engine/types';
import { BRASS, GOLD, INK, MIST, NUM_FONT, PARCHMENT, SERIF_FONT, SUIT_COLORS, useSvgId } from './palette';
import { SuitIcon } from './icons';

export interface CardFrameProps {
  suit: Suit;
  cost: number;
  name: string;
  /** 卡面插画，通常是 <BuildingArt />；其根 svg 会被拉伸填满画窗。 */
  children?: ReactNode;
  faceDown?: boolean;
  /** 卡牌宽度（px），高度按 5:7。默认 150。 */
  width?: number;
  /** 可选的效果说明（奇观）。 */
  text?: string;
  className?: string;
  style?: CSSProperties;
  /** 奇观金箔微光动画，默认开启（系统 reduced-motion 时自动停止）。 */
  shimmer?: boolean;
}

const VB_W = 100;
const VB_H = 140;
// 画窗
const AX = 7;
const AY = 16;
const AW = 86;
const AH = 76;
// 名称缎带与羊皮纸区
const NAME_Y = 94.5;
const PAPER_Y = 109;
const PAPER_H = 26;

const CARD_CSS = `
.dp-card-art>svg{width:100%!important;height:100%!important;display:block}
.dp-foil-shine{animation:dp-foil 5.5s cubic-bezier(.45,.05,.55,.95) infinite}
@keyframes dp-foil{0%{transform:translateX(-160px)}55%,100%{transform:translateX(160px)}}
.dp-foil-glint{animation:dp-glint 5.5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes dp-glint{0%,40%,100%{opacity:0;transform:scale(.4)}48%{opacity:1;transform:scale(1)}56%{opacity:0;transform:scale(.4)}}
@media (prefers-reduced-motion: reduce){.dp-foil-shine,.dp-foil-glint{animation:none!important}.dp-foil-shine{opacity:0}}
`;

function hexPts(cx: number, cy: number, r: number): [number, number][] {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as [number, number];
  });
}

function ptsPath(pts: [number, number][]): string {
  return `M${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L')} Z`;
}

/** 切面宝石：外圈 6 个斜面按光照方向明暗，中央台面渐变，加高光。 */
function FacetGem({ id, cx, cy, r, color }: { id: string; cx: number; cy: number; r: number; color: { base: string; light: string; dark: string } }) {
  const outer = hexPts(cx, cy, r);
  const inner = hexPts(cx, cy - r * 0.04, r * 0.56);
  const light = (-3 * Math.PI) / 4; // 左上
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-gem`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={color.light} />
          <stop offset="0.5" stopColor={color.base} />
          <stop offset="1" stopColor={color.dark} />
        </linearGradient>
        <radialGradient id={`${id}-table`} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#fff" stopOpacity={0.65} />
          <stop offset="0.4" stopColor={color.light} stopOpacity={0.4} />
          <stop offset="1" stopColor={color.dark} stopOpacity={0.2} />
        </radialGradient>
        <linearGradient id={`${id}-bezel`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor={BRASS.hi} />
          <stop offset="0.5" stopColor={BRASS.base} />
          <stop offset="1" stopColor={BRASS.deep} />
        </linearGradient>
      </defs>
      <path d={ptsPath(hexPts(cx + 0.4, cy + 1.2, r + 1.6))} fill="#000" opacity={0.45} />
      <path d={ptsPath(hexPts(cx, cy, r + 1.6))} fill={`url(#${id}-bezel)`} />
      <path d={ptsPath(outer)} fill={`url(#${id}-gem)`} />
      {outer.map((p, i) => {
        const q = outer[(i + 1) % 6];
        const a = inner[i];
        const b = inner[(i + 1) % 6];
        const mid = (Math.PI / 3) * (i + 0.5) - Math.PI / 2;
        const k = Math.cos(mid - light);
        return (
          <path
            key={i}
            d={ptsPath([p, q, b, a])}
            fill={k > 0 ? '#fff' : '#000'}
            opacity={Math.abs(k) * (k > 0 ? 0.42 : 0.38)}
            stroke={color.dark}
            strokeWidth={0.25}
            strokeOpacity={0.6}
          />
        );
      })}
      <path d={ptsPath(inner)} fill={`url(#${id}-table)`} stroke="#fff" strokeOpacity={0.35} strokeWidth={0.3} />
      <path d={`M${cx - r * 0.62} ${cy - r * 0.38} L${cx - r * 0.2} ${cy - r * 0.78}`} stroke="#fff" strokeWidth={0.9} strokeLinecap="round" opacity={0.85} />
      <circle cx={cx + r * 0.42} cy={cy + r * 0.5} r={0.5} fill="#fff" opacity={0.6} />
    </g>
  );
}

/** 色条压印花纹（10×10 平铺单元）。 */
const STRIP_MOTIF: Record<Suit, string> = {
  trade: 'M5 1.6 L8.4 5 L5 8.4 L1.6 5 Z M5 3.6 L6.4 5 L5 6.4 L3.6 5 Z',
  shrine: 'M0 6.4 Q2.5 2.4 5 5.2 Q6.4 6.8 7.6 5.4 Q8.6 4 10 5',
  academy: 'M5 1.4 L5.9 4.1 L8.6 5 L5.9 5.9 L5 8.6 L4.1 5.9 L1.4 5 L4.1 4.1 Z',
  guard: 'M0 7.4 L5 3 L10 7.4 M0 9.6 L5 5.2 L10 9.6',
  marvel: 'M5 1.4 L8.6 5 L5 8.6 L1.4 5 Z M1.4 5 L8.6 5 M5 1.4 L5 8.6',
};

/** 黄铜角饰（以 0,0 为角，向 +x +y 展开）。 */
function CornerFiligree({ color, hi }: { color: string; hi: string }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d="M0 0 L8 0 Q4.4 0.8 2.6 2.6 Q0.8 4.4 0 8 Z" fill={color} />
      <path d="M2.2 9.6 Q3 4.4 9.6 2.2" stroke={color} strokeWidth={0.6} />
      <circle cx={10.6} cy={1.6} r={0.8} fill={color} />
      <circle cx={1.6} cy={10.6} r={0.8} fill={color} />
      <path d="M0.6 0.6 L6 0.6" stroke={hi} strokeWidth={0.4} opacity={0.8} />
    </g>
  );
}

/** 卡背：靛蓝底、浪纹雕版、星盘罗盘徽与潮汐钥匙、黄铜细边。 */
export function CardBack({ width = 150, className, style }: { width?: number; className?: string; style?: CSSProperties }) {
  const id = useSvgId('cb');
  const rays = Array.from({ length: 16 }, (_, i) => i * 22.5);
  return (
    <svg viewBox={`0 0 ${VB_W} ${VB_H}`} width={width} height={(width * VB_H) / VB_W} className={className} style={style} role="img" aria-label="卡背">
      <defs>
        <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={BRASS.hi} />
          <stop offset="0.3" stopColor={BRASS.base} />
          <stop offset="0.55" stopColor={BRASS.dark} />
          <stop offset="0.75" stopColor={BRASS.light} />
          <stop offset="1" stopColor={BRASS.deep} />
        </linearGradient>
        <radialGradient id={`${id}-bg`} cx="50%" cy="48%" r="72%">
          <stop offset="0" stopColor="#2c3c86" />
          <stop offset="0.55" stopColor={INK.indigo} />
          <stop offset="1" stopColor="#060918" />
        </radialGradient>
        <pattern id={`${id}-wave`} width={12} height={7} patternUnits="userSpaceOnUse">
          <path d="M0 5.6 Q3 1.4 6 5.6 T12 5.6" fill="none" stroke={BRASS.base} strokeWidth={0.45} opacity={0.35} />
          <path d="M0 6.2 Q3 2 6 6.2 T12 6.2" fill="none" stroke="#000" strokeWidth={0.4} opacity={0.35} />
        </pattern>
        <radialGradient id={`${id}-medal`} cx="42%" cy="36%" r="70%">
          <stop offset="0" stopColor="#24306e" />
          <stop offset="1" stopColor="#080c22" />
        </radialGradient>
        <linearGradient id={`${id}-ring`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={BRASS.hi} />
          <stop offset="0.5" stopColor={BRASS.base} />
          <stop offset="1" stopColor={BRASS.dark} />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor={GOLD.light} stopOpacity={0.35} />
          <stop offset="1" stopColor={GOLD.light} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={VB_W} height={VB_H} rx={6.4} fill={`url(#${id}-edge)`} />
      <rect x={1.5} y={1.5} width={VB_W - 3} height={VB_H - 3} rx={5.2} fill={`url(#${id}-bg)`} />
      <rect x={5} y={5} width={VB_W - 10} height={VB_H - 10} rx={3.2} fill={`url(#${id}-wave)`} stroke={BRASS.base} strokeWidth={0.8} />
      <rect x={7.4} y={7.4} width={VB_W - 14.8} height={VB_H - 14.8} rx={2.4} fill="none" stroke={BRASS.dark} strokeWidth={0.45} />
      {[
        [7.4, 7.4, 0],
        [92.6, 7.4, 90],
        [92.6, 132.6, 180],
        [7.4, 132.6, 270],
      ].map(([x, y, r]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${r})`}>
          <CornerFiligree color={BRASS.base} hi={BRASS.hi} />
        </g>
      ))}
      <circle cx={50} cy={70} r={40} fill={`url(#${id}-glow)`} />
      <g transform="translate(50 70)">
        <circle r={31} fill={`url(#${id}-medal)`} />
        <circle r={31} fill="none" stroke={`url(#${id}-ring)`} strokeWidth={2} />
        <circle r={28.4} fill="none" stroke={BRASS.dark} strokeWidth={0.5} />
        {Array.from({ length: 48 }, (_, i) => (
          <line key={i} x1={0} y1={-28.4} x2={0} y2={i % 6 === 0 ? -25.6 : -27.2} stroke={BRASS.base} strokeWidth={0.4} transform={`rotate(${i * 7.5})`} />
        ))}
        <circle r={23} fill="none" stroke={BRASS.dark} strokeWidth={0.5} strokeDasharray="0.8 1.6" />
        {rays.map((a, i) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d={i % 2 ? 'M0 -21 L1.4 -9 L0 -8 Z' : 'M0 -24 L2.6 -7 L0 -6 Z'} fill={i % 4 === 0 ? BRASS.hi : BRASS.base} />
            <path d={i % 2 ? 'M0 -21 L-1.4 -9 L0 -8 Z' : 'M0 -24 L-2.6 -7 L0 -6 Z'} fill={i % 4 === 0 ? BRASS.base : BRASS.dark} />
          </g>
        ))}
        <circle r={10.4} fill={INK.indigo} stroke={`url(#${id}-ring)`} strokeWidth={1.4} />
        <path d="M-6 0.6 Q-3 -3.2 0 0.6 T6 0.6" fill="none" stroke={BRASS.light} strokeWidth={1.3} strokeLinecap="round" />
        <path d="M-5.6 4.4 Q-2.8 1 0 4.4 T5.6 4.4" fill="none" stroke={MIST.base} strokeWidth={0.9} strokeLinecap="round" opacity={0.7} />
        <path d="M0 -8 L1 -5.2 L0 -3.6 L-1 -5.2 Z" fill={BRASS.hi} />
      </g>
      <text x={50} y={22.4} textAnchor="middle" fontSize={7.4} fontWeight={700} letterSpacing={3.4} fill={BRASS.light} fontFamily={SERIF_FONT} stroke={INK.night} strokeWidth={1.2} paintOrder="stroke">
        浮港议会
      </text>
      <path d="M30 25.6 L44 25.6 M56 25.6 L70 25.6" stroke={BRASS.base} strokeWidth={0.5} />
      <path d="M50 24.2 L51.4 25.6 L50 27 L48.6 25.6 Z" fill={BRASS.base} />
      <text x={50} y={121.6} textAnchor="middle" fontSize={6} letterSpacing={2.6} fill={BRASS.base} fontFamily={NUM_FONT}>
        DRIFTPORT
      </text>
      <path d="M1.8 6 Q2.6 2.6 6 1.8 L94 1.8" fill="none" stroke="#fff" strokeWidth={0.5} opacity={0.35} />
    </svg>
  );
}

export function CardFrame({ suit, cost, name, children, faceDown = false, width = 150, text, className, style, shimmer = true }: CardFrameProps) {
  const id = useSvgId('cf');
  if (faceDown) return <CardBack width={width} className={className} style={style} />;
  const c = SUIT_COLORS[suit];
  const height = (width * VB_H) / VB_W;
  const isMarvel = suit === 'marvel';
  const nameSize = name.length > 5 ? 6.4 : name.length > 4 ? 7 : 7.6;
  const motif = STRIP_MOTIF[suit];
  const edgeStops = isMarvel
    ? [
        ['0', '#fff3c0'],
        ['0.22', '#e6b84a'],
        ['0.42', '#8a5a14'],
        ['0.6', '#f7d77c'],
        ['0.8', '#b07a22'],
        ['1', '#5a3a0a'],
      ]
    : [
        ['0', BRASS.hi],
        ['0.3', BRASS.base],
        ['0.55', BRASS.dark],
        ['0.75', BRASS.light],
        ['1', BRASS.deep],
      ];
  const edgeW = isMarvel ? 2.6 : 1.5;
  return (
    <div className={className} style={{ position: 'relative', width, height, flex: 'none', ...style }} role="img" aria-label={`${name}，${c.name}，费用 ${cost}`}>
      <style>{CARD_CSS}</style>
      {/* 底层：边框、卡身、画窗底 */}
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} width={width} height={height} style={{ position: 'absolute', inset: 0 }} aria-hidden>
        <defs>
          <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="1" y2="1">
            {edgeStops.map(([o, col]) => (
              <stop key={o} offset={o} stopColor={col} />
            ))}
          </linearGradient>
          <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={isMarvel ? '#2a1a48' : INK.indigo} />
            <stop offset="1" stopColor={isMarvel ? '#0e0820' : '#080c20'} />
          </linearGradient>
          <pattern id={`${id}-linen`} width={2} height={2} patternUnits="userSpaceOnUse">
            <path d="M0 0.5 L2 0.5 M0.5 0 L0.5 2" stroke="#fff" strokeWidth={0.15} opacity={0.08} />
          </pattern>
        </defs>
        <rect x={0} y={0} width={VB_W} height={VB_H} rx={6.4} fill={`url(#${id}-edge)`} />
        <rect x={edgeW} y={edgeW} width={VB_W - edgeW * 2} height={VB_H - edgeW * 2} rx={6.4 - edgeW * 0.6} fill={`url(#${id}-body)`} />
        <rect x={edgeW} y={edgeW} width={VB_W - edgeW * 2} height={VB_H - edgeW * 2} rx={6.4 - edgeW * 0.6} fill={`url(#${id}-linen)`} />
        <rect x={AX} y={AY} width={AW} height={AH} fill={INK.deep} />
      </svg>
      {/* 画窗 */}
      <div
        className="dp-card-art"
        style={{
          position: 'absolute',
          left: `${(AX / VB_W) * 100}%`,
          top: `${(AY / VB_H) * 100}%`,
          width: `${(AW / VB_W) * 100}%`,
          height: `${(AH / VB_H) * 100}%`,
          overflow: 'hidden',
        }}
      >
        {children}
      </div>
      {/* 顶层框饰 */}
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} width={width} height={height} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} aria-hidden>
        <defs>
          <linearGradient id={`${id}-strip`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={c.light} />
            <stop offset="0.35" stopColor={c.base} />
            <stop offset="1" stopColor={c.dark} />
          </linearGradient>
          <pattern id={`${id}-motif`} width={10} height={10} patternUnits="userSpaceOnUse" x={0} y={4}>
            <path d={motif} fill="none" stroke="#fff" strokeWidth={0.6} opacity={0.5} transform="translate(-0.3 -0.35)" />
            <path d={motif} fill="none" stroke="#000" strokeWidth={0.6} opacity={0.4} transform="translate(0.3 0.35)" />
          </pattern>
          <linearGradient id={`${id}-frame`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={BRASS.hi} />
            <stop offset="0.5" stopColor={BRASS.base} />
            <stop offset="1" stopColor={BRASS.dark} />
          </linearGradient>
          <radialGradient id={`${id}-vig`} cx="50%" cy="45%" r="72%">
            <stop offset="0.6" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.45} />
          </radialGradient>
          <filter id={`${id}-paper`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9 0.6" numOctaves={3} seed={7} result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.42  0 0 0 0 0.3  0 0 0 0 0.16  0 0 0 -1.1 0.75" result="spec" />
            <feTurbulence type="fractalNoise" baseFrequency="0.06 0.12" numOctaves={2} seed={3} result="m" />
            <feColorMatrix in="m" type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.4  0 0 0 0 0.2  0 0 0 -0.9 0.55" result="blot" />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="blot" />
              <feMergeNode in="spec" />
            </feMerge>
            <feComposite in2="SourceAlpha" operator="in" />
          </filter>
          <radialGradient id={`${id}-burn`} cx="50%" cy="50%" r="62%">
            <stop offset="0.55" stopColor={PARCHMENT.edge} stopOpacity={0} />
            <stop offset="1" stopColor="#6a4a22" stopOpacity={0.55} />
          </radialGradient>
          <linearGradient id={`${id}-ribbon`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={isMarvel ? '#4a2a78' : '#2a3672'} />
            <stop offset="1" stopColor={isMarvel ? '#1e0e38' : '#0e1434'} />
          </linearGradient>
          {isMarvel && (
            <>
              <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#fff" stopOpacity={0} />
                <stop offset="0.5" stopColor="#fff8dc" stopOpacity={0.95} />
                <stop offset="1" stopColor="#fff" stopOpacity={0} />
              </linearGradient>
              <mask id={`${id}-foilmask`}>
                <path fillRule="evenodd" fill="#fff" d={`M0 6.4 Q0 0 6.4 0 L93.6 0 Q100 0 100 6.4 L100 133.6 Q100 140 93.6 140 L6.4 140 Q0 140 0 133.6 Z M${edgeW} ${edgeW + 4} Q${edgeW} ${edgeW} ${edgeW + 4} ${edgeW} L${100 - edgeW - 4} ${edgeW} Q${100 - edgeW} ${edgeW} ${100 - edgeW} ${edgeW + 4} L${100 - edgeW} ${140 - edgeW - 4} Q${100 - edgeW} ${140 - edgeW} ${100 - edgeW - 4} ${140 - edgeW} L${edgeW + 4} ${140 - edgeW} Q${edgeW} ${140 - edgeW} ${edgeW} ${140 - edgeW - 4} Z`} />
                <rect x={AX - 1.4} y={AY - 1.4} width={AW + 2.8} height={AH + 2.8} fill="none" stroke="#fff" strokeWidth={1.4} />
              </mask>
            </>
          )}
        </defs>
        {/* 画窗暗角与黄铜斜面框 */}
        <rect x={AX} y={AY} width={AW} height={AH} fill={`url(#${id}-vig)`} />
        <rect x={AX - 0.7} y={AY - 0.7} width={AW + 1.4} height={AH + 1.4} fill="none" stroke={`url(#${id}-frame)`} strokeWidth={1.4} />
        <path d={`M${AX} ${AY + AH} L${AX} ${AY} L${AX + AW} ${AY}`} fill="none" stroke="#000" strokeWidth={0.6} opacity={0.5} />
        <path d={`M${AX - 1.4} ${AY + AH + 1.4} L${AX + AW + 1.4} ${AY + AH + 1.4} L${AX + AW + 1.4} ${AY - 1.4}`} fill="none" stroke={BRASS.deep} strokeWidth={0.5} />
        {[
          [AX - 1.4, AY - 1.4, 0],
          [AX + AW + 1.4, AY - 1.4, 90],
          [AX + AW + 1.4, AY + AH + 1.4, 180],
          [AX - 1.4, AY + AH + 1.4, 270],
        ].map(([x, y, r]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${r}) scale(0.55)`}>
            <CornerFiligree color={isMarvel ? '#f2cf6a' : BRASS.base} hi={BRASS.hi} />
          </g>
        ))}
        {/* 色条（压印花纹） */}
        <g>
          <rect x={3.6} y={3.6} width={92.8} height={10.4} rx={2.6} fill={`url(#${id}-strip)`} />
          <rect x={3.6} y={3.6} width={92.8} height={10.4} rx={2.6} fill={`url(#${id}-motif)`} />
          <rect x={3.6} y={3.6} width={92.8} height={10.4} rx={2.6} fill="none" stroke={`url(#${id}-frame)`} strokeWidth={0.8} />
          <path d="M6 4.6 L94 4.6" stroke="#fff" strokeWidth={0.5} opacity={0.45} />
          <text x={58} y={11.6} textAnchor="middle" fontSize={5} fontWeight={700} letterSpacing={2.2} fill="#fff" fontFamily={SERIF_FONT} stroke={c.dark} strokeWidth={1.2} paintOrder="stroke" opacity={0.92}>
            {c.name}
          </text>
        </g>
        {/* 名称缎带 */}
        <g>
          <path d={`M2.6 ${NAME_Y + 3} L8 ${NAME_Y + 1} L8 ${NAME_Y + 12} L2.6 ${NAME_Y + 14} L5 ${NAME_Y + 8.5} Z`} fill={c.dark} stroke={BRASS.dark} strokeWidth={0.4} />
          <path d={`M97.4 ${NAME_Y + 3} L92 ${NAME_Y + 1} L92 ${NAME_Y + 12} L97.4 ${NAME_Y + 14} L95 ${NAME_Y + 8.5} Z`} fill={c.dark} stroke={BRASS.dark} strokeWidth={0.4} />
          <path d={`M7 ${NAME_Y} L93 ${NAME_Y} L93 ${NAME_Y + 12.4} L7 ${NAME_Y + 12.4} Z`} fill={`url(#${id}-ribbon)`} stroke={`url(#${id}-frame)`} strokeWidth={0.9} />
          <path d={`M9 ${NAME_Y + 1.8} L91 ${NAME_Y + 1.8} M9 ${NAME_Y + 10.6} L91 ${NAME_Y + 10.6}`} stroke={c.base} strokeWidth={0.4} opacity={0.75} />
          <text x={50} y={NAME_Y + 8.9} textAnchor="middle" fontSize={nameSize} fontWeight={800} fill={isMarvel ? '#ffe9a8' : BRASS.light} fontFamily={SERIF_FONT} letterSpacing={0.8} stroke="#05060f" strokeWidth={1.1} paintOrder="stroke">
            {name}
          </text>
        </g>
        {/* 羊皮纸文字区 */}
        <g>
          <rect x={7} y={PAPER_Y + 0.6} width={86} height={PAPER_H} rx={1.6} fill="#000" opacity={0.4} />
          <rect x={7} y={PAPER_Y} width={86} height={PAPER_H} rx={1.6} fill={PARCHMENT.base} filter={`url(#${id}-paper)`} />
          <rect x={7} y={PAPER_Y} width={86} height={PAPER_H} rx={1.6} fill={`url(#${id}-burn)`} />
          <rect x={8.6} y={PAPER_Y + 1.6} width={82.8} height={PAPER_H - 3.2} rx={0.8} fill="none" stroke={PARCHMENT.edge} strokeWidth={0.4} opacity={0.8} />
          {!text && (
            <g>
              <path d={`M26 ${PAPER_Y + 8} Q38 ${PAPER_Y + 4.6} 50 ${PAPER_Y + 8} Q62 ${PAPER_Y + 4.6} 74 ${PAPER_Y + 8}`} fill="none" stroke={c.dark} strokeWidth={0.6} opacity={0.8} />
              <path d={`M50 ${PAPER_Y + 6} L51.6 ${PAPER_Y + 8} L50 ${PAPER_Y + 10} L48.4 ${PAPER_Y + 8} Z`} fill={c.dark} />
              <text x={50} y={PAPER_Y + 17} textAnchor="middle" fontSize={5.6} fontWeight={700} fill={PARCHMENT.ink} fontFamily={SERIF_FONT} letterSpacing={1.4}>
                计分 {cost}
              </text>
              <text x={50} y={PAPER_Y + 22.4} textAnchor="middle" fontSize={3.6} fill={c.dark} fontFamily={NUM_FONT} letterSpacing={1.6} opacity={0.9}>
                {c.nameEn.toUpperCase()} DISTRICT
              </text>
            </g>
          )}
        </g>
        {/* 费用宝石 */}
        <FacetGem id={id} cx={12.6} cy={13} r={8.6} color={c} />
        <text x={12.6} y={16.9} textAnchor="middle" fontSize={11} fontWeight={700} fill="#fff" stroke="#0a0614" strokeWidth={2.2} paintOrder="stroke" fontFamily={NUM_FONT}>
          {cost}
        </text>
        {/* 卡面高光 */}
        <path d="M2 8 Q2.4 2.4 8 2 L60 2" fill="none" stroke="#fff" strokeWidth={0.5} opacity={0.45} />
        {isMarvel && (
          <g mask={`url(#${id}-foilmask)`}>
            <rect x={0} y={0} width={100} height={140} fill="#ffe8a0" opacity={0.08} />
            {shimmer && (
              <g className="dp-foil-shine">
                <rect x={-30} y={-20} width={30} height={180} fill={`url(#${id}-shine)`} transform="rotate(18 -15 70)" />
              </g>
            )}
          </g>
        )}
        {isMarvel && shimmer && (
          <g fill="#fff">
            <path className="dp-foil-glint" d="M95 20 L95.8 22.4 L98.2 23.2 L95.8 24 L95 26.4 L94.2 24 L91.8 23.2 L94.2 22.4 Z" />
            <path className="dp-foil-glint" style={{ animationDelay: '2.2s' }} d="M5 118 L5.6 119.8 L7.4 120.4 L5.6 121 L5 122.8 L4.4 121 L2.6 120.4 L4.4 119.8 Z" />
          </g>
        )}
      </svg>
      {/* 颜色徽 */}
      <div style={{ position: 'absolute', right: `${(1.6 / VB_W) * 100}%`, top: `${(0.6 / VB_H) * 100}%`, width: width * 0.16, height: width * 0.16, pointerEvents: 'none' }}>
        <SuitIcon suit={suit} size="100%" />
      </div>
      {text && (
        <div
          style={{
            position: 'absolute',
            left: '10%',
            right: '10%',
            top: `${((PAPER_Y + 1.6) / VB_H) * 100}%`,
            height: `${((PAPER_H - 3.2) / VB_H) * 100}%`,
            color: PARCHMENT.ink,
            fontFamily: SERIF_FONT,
            fontWeight: 600,
            fontSize: Math.max(8, width * 0.058),
            lineHeight: 1.22,
            textAlign: 'center',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          {text}
        </div>
      )}
    </div>
  );
}
