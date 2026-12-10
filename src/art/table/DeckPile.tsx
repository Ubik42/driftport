// 牌堆：卡背朝上，侧面按张数显示厚度与纸页层次。
import type { CSSProperties } from 'react';
import { BRASS, PARCHMENT } from '../palette';
import { CardBack } from '../CardFrame';

export interface DeckPileProps {
  /** 张数，决定厚度；0 时显示空槽。 */
  count: number;
  /** 卡宽（px），默认 90。 */
  width?: number;
  /** 满厚度对应的张数，默认 66（整副牌堆）。 */
  max?: number;
  className?: string;
  style?: CSSProperties;
}

export function DeckPile({ count, width = 90, max = 66, className, style }: DeckPileProps) {
  const h = width * 1.4;
  const maxT = width * 0.2;
  const t = count <= 0 ? 0 : Math.max(1.5, (Math.min(count, max) / max) * maxT);
  const layers = Math.max(1, Math.round(t / 1.6));
  const W = width + t * 0.5 + 6;
  const H = h + t + 8;
  return (
    <div className={className} style={{ position: 'relative', width: W, height: H, flex: 'none', ...style }} role="img" aria-label={`牌堆 ${count} 张`}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, overflow: 'visible' }} aria-hidden>
        <defs>
          <radialGradient id="dp-deck-sh" cx="50%" cy="50%" r="50%">
            <stop offset="0.6" stopColor="#000" stopOpacity={0.5} />
            <stop offset="1" stopColor="#000" stopOpacity={0} />
          </radialGradient>
        </defs>
        <ellipse cx={W / 2 + t * 0.25} cy={h + t + 1} rx={width * 0.62} ry={7 + t * 0.2} fill="url(#dp-deck-sh)" />
        {count <= 0 ? (
          <rect x={1} y={1} width={width} height={h} rx={width * 0.064} fill="none" stroke={BRASS.base} strokeWidth={1.2} strokeDasharray="5 4" opacity={0.55} />
        ) : (
          <g>
            {/* 侧面纸页 */}
            <rect x={t * 0.5} y={t} width={width} height={h} rx={width * 0.064} fill="#1a1410" />
            {Array.from({ length: layers }, (_, i) => {
              const k = (i + 1) / layers;
              return (
                <rect
                  key={i}
                  x={t * 0.5 * k}
                  y={t * k}
                  width={width}
                  height={h}
                  rx={width * 0.064}
                  fill={i % 2 ? PARCHMENT.dark : PARCHMENT.base}
                  stroke={i % 3 === 0 ? BRASS.dark : '#5a4a32'}
                  strokeWidth={0.6}
                  opacity={0.95}
                />
              );
            }).reverse()}
          </g>
        )}
      </svg>
      {count > 0 && <CardBack width={width} style={{ position: 'absolute', left: 0, top: 0, filter: 'drop-shadow(0 1px 1px rgba(0,0,0,.5))' }} />}
    </div>
  );
}
