// 卡牌框（费用宝石、色条、名称栏）与卡背。
import type { CSSProperties, ReactNode } from 'react';
import type { Suit } from '../engine/types';
import { GOLD, INK, MIST, SERIF_FONT, SUIT_COLORS, useSvgId } from './palette';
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
}

const VB_W = 100;
const VB_H = 140;
// 画窗
const AX = 7;
const AY = 15;
const AW = 86;
const AH = 80;

const ART_CSS = '.dp-card-art>svg{width:100%!important;height:100%!important;display:block}';

function gemPath(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`);
  }
  return `M${pts.join(' L')} Z`;
}

/** 卡背：夜色底、云纹、罗盘与潮汐钥匙徽。 */
export function CardBack({ width = 150, className, style }: { width?: number; className?: string; style?: CSSProperties }) {
  const id = useSvgId('cb');
  const rays = Array.from({ length: 16 }, (_, i) => i * 22.5);
  return (
    <svg viewBox={`0 0 ${VB_W} ${VB_H}`} width={width} height={(width * VB_H) / VB_W} className={className} style={style} role="img" aria-label="卡背">
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="45%" r="70%">
          <stop offset="0" stopColor={INK.mid} />
          <stop offset="1" stopColor={INK.night} />
        </radialGradient>
        <pattern id={`${id}-wave`} width={16} height={10} patternUnits="userSpaceOnUse">
          <path d="M0 8 Q4 2 8 8 T16 8" fill="none" stroke={GOLD.dark} strokeWidth={0.6} opacity={0.55} />
        </pattern>
      </defs>
      <rect x={0.6} y={0.6} width={VB_W - 1.2} height={VB_H - 1.2} rx={6} fill={`url(#${id}-bg)`} stroke={GOLD.dark} strokeWidth={1.2} />
      <rect x={5} y={5} width={VB_W - 10} height={VB_H - 10} rx={3.5} fill={`url(#${id}-wave)`} stroke={GOLD.base} strokeWidth={0.9} />
      <rect x={8} y={8} width={VB_W - 16} height={VB_H - 16} rx={2.5} fill="none" stroke={GOLD.dark} strokeWidth={0.5} />
      {/* 角饰 */}
      {[
        [8, 8, 0],
        [92, 8, 90],
        [92, 132, 180],
        [8, 132, 270],
      ].map(([x, y, r]) => (
        <path key={`${x}-${y}`} d="M0 0 L9 0 Q4 1 2 3 Q1 5 0 9 Z" fill={GOLD.base} transform={`translate(${x} ${y}) rotate(${r})`} />
      ))}
      <g transform="translate(50 70)">
        <circle r={30} fill={INK.deep} stroke={GOLD.base} strokeWidth={1.2} />
        <circle r={26} fill="none" stroke={GOLD.dark} strokeWidth={0.6} strokeDasharray="1.5 2" />
        {rays.map((a, i) => (
          <path key={a} d={i % 2 ? 'M0 -24 L1.6 -8 L-1.6 -8 Z' : 'M0 -27 L3 -6 L-3 -6 Z'} fill={i % 4 === 0 ? GOLD.light : GOLD.dark} transform={`rotate(${a})`} />
        ))}
        <circle r={10} fill={INK.indigo} stroke={GOLD.light} strokeWidth={1.4} />
        <path d="M-5.5 1 Q-2.8 -3 0 1 T5.5 1" fill="none" stroke={GOLD.light} strokeWidth={1.4} strokeLinecap="round" />
        <path d="M-5.5 5 Q-2.8 1 0 5 T5.5 5" fill="none" stroke={MIST.base} strokeWidth={1} strokeLinecap="round" opacity={0.7} />
        <circle cy={-5} r={1.6} fill={GOLD.light} />
      </g>
      <text x={50} y={122} textAnchor="middle" fontSize={7} letterSpacing={2.4} fill={GOLD.base} fontFamily="Georgia,serif">DRIFTPORT</text>
      <text x={50} y={22} textAnchor="middle" fontSize={7} letterSpacing={3} fill={GOLD.base} fontFamily={SERIF_FONT}>浮港议会</text>
    </svg>
  );
}

export function CardFrame({ suit, cost, name, children, faceDown = false, width = 150, text, className, style }: CardFrameProps) {
  const id = useSvgId('cf');
  if (faceDown) return <CardBack width={width} className={className} style={style} />;
  const c = SUIT_COLORS[suit];
  const height = (width * VB_H) / VB_W;
  const isMarvel = suit === 'marvel';
  const nameSize = name.length > 5 ? 6.6 : 7.6;
  return (
    <div className={className} style={{ position: 'relative', width, height, flex: 'none', ...style }} role="img" aria-label={`${name}，${c.name}，费用 ${cost}`}>
      <style>{ART_CSS}</style>
      {/* 底层 */}
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={INK.indigo} />
            <stop offset="1" stopColor={INK.night} />
          </linearGradient>
        </defs>
        <rect x={0.6} y={0.6} width={VB_W - 1.2} height={VB_H - 1.2} rx={6} fill={`url(#${id}-body)`} stroke={isMarvel ? c.light : GOLD.dark} strokeWidth={1.2} />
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
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} width={width} height={height} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <defs>
          <linearGradient id={`${id}-strip`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={c.dark} />
            <stop offset="0.5" stopColor={c.base} />
            <stop offset="1" stopColor={c.dark} />
          </linearGradient>
          <linearGradient id={`${id}-gem`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={c.light} />
            <stop offset="0.55" stopColor={c.base} />
            <stop offset="1" stopColor={c.dark} />
          </linearGradient>
        </defs>
        {/* 色条 */}
        <rect x={4} y={4} width={92} height={10} rx={2.5} fill={`url(#${id}-strip)`} stroke={GOLD.base} strokeWidth={0.8} />
        <path d="M24 9 L74 9" stroke={c.light} strokeWidth={0.5} opacity={0.6} strokeDasharray="1 2" />
        {/* 画窗金框 */}
        <rect x={AX} y={AY} width={AW} height={AH} fill="none" stroke={GOLD.base} strokeWidth={1.2} />
        <rect x={AX - 1.8} y={AY - 1.8} width={AW + 3.6} height={AH + 3.6} fill="none" stroke={GOLD.dark} strokeWidth={0.5} />
        {/* 名称栏 */}
        <path d="M6 99 L94 99 L90 106 L94 113 L6 113 L10 106 Z" fill={INK.indigo} stroke={GOLD.base} strokeWidth={0.9} strokeLinejoin="round" />
        <path d="M11 101.5 L89 101.5 M11 110.5 L89 110.5" stroke={c.base} strokeWidth={0.5} opacity={0.8} />
        <text x={50} y={108.6} textAnchor="middle" fontSize={nameSize} fontWeight={700} fill={GOLD.light} fontFamily={SERIF_FONT} letterSpacing={0.6}>
          {name}
        </text>
        {/* 底部说明区 */}
        {!text && (
          <g>
            <path d="M22 125 Q30 119 38 125 Q44 121 50 125 Q56 121 62 125 Q70 119 78 125" fill="none" stroke={GOLD.dark} strokeWidth={0.7} />
            <text x={50} y={133} textAnchor="middle" fontSize={5} fill={c.light} fontFamily={SERIF_FONT} letterSpacing={1.2} opacity={0.9}>
              {c.name} · {c.nameEn.toUpperCase()}
            </text>
          </g>
        )}
        {/* 费用宝石 */}
        <g>
          <path d={gemPath(13, 14, 10.5)} fill={GOLD.dark} />
          <path d={gemPath(13, 13.4, 10)} fill={`url(#${id}-gem)`} stroke={GOLD.light} strokeWidth={1.2} strokeLinejoin="round" />
          <path d={gemPath(13, 13.4, 6.6)} fill="none" stroke="#fff" strokeWidth={0.5} opacity={0.45} />
          <path d="M8 8.6 L11 6.6" stroke="#fff" strokeWidth={1} strokeLinecap="round" opacity={0.7} />
          <text x={13} y={17.6} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="#fff" stroke={INK.night} strokeWidth={2.2} paintOrder="stroke" fontFamily="Georgia,'Times New Roman',serif">
            {cost}
          </text>
        </g>
      </svg>
      {/* 颜色徽 */}
      <div style={{ position: 'absolute', right: `${(2 / VB_W) * 100}%`, top: `${(1.5 / VB_H) * 100}%`, width: width * 0.15, height: width * 0.15, pointerEvents: 'none' }}>
        <SuitIcon suit={suit} size="100%" />
      </div>
      {text && (
        <div
          style={{
            position: 'absolute',
            left: '8%',
            right: '8%',
            top: `${(115 / VB_H) * 100}%`,
            bottom: `${(4 / VB_H) * 100}%`,
            color: '#e6dcc4',
            fontFamily: SERIF_FONT,
            fontSize: Math.max(8, width * 0.056),
            lineHeight: 1.25,
            textAlign: 'center',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {text}
        </div>
      )}
    </div>
  );
}
