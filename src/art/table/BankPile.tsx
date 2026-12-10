// 银行金币堆：几摞高低不一的金币与散落的金币，带暖色反光。
import type { CSSProperties } from 'react';
import { GOLD, seededRandom, useSvgId } from '../palette';
import { CoinDefs, CoinShape } from '../icons';

export interface BankPileProps {
  /** 宽度（px），高度为宽度的 0.75。默认 140。 */
  size?: number;
  /** 视觉丰度：影响堆数与高度，默认 30。 */
  count?: number;
  /** 布局随机种子，默认 7。 */
  seed?: number;
  className?: string;
  style?: CSSProperties;
}

export function BankPile({ size = 140, count = 30, seed = 7, className, style }: BankPileProps) {
  const id = useSvgId('bank');
  const rnd = seededRandom(seed);
  const amount = Math.max(1, Math.min(60, count));
  // 摞：从后往前绘制（y 由小到大）
  const base: { x: number; y: number; h: number }[] = [
    { x: 46, y: 40, h: 7 },
    { x: 72, y: 42, h: 5 },
    { x: 30, y: 50, h: 4 },
    { x: 58, y: 54, h: 6 },
    { x: 86, y: 54, h: 3 },
    { x: 42, y: 64, h: 3 },
    { x: 70, y: 66, h: 2 },
  ];
  const scale = Math.min(1, 0.35 + amount / 45);
  const stacks = base.slice(0, Math.max(2, Math.ceil((amount / 60) * base.length) + 1)).map((s) => ({ ...s, h: Math.max(1, Math.round(s.h * scale)) }));
  const loose = Array.from({ length: Math.min(6, 2 + Math.floor(amount / 12)) }, () => ({ x: 18 + rnd() * 84, y: 66 + rnd() * 14, tilt: 0.38 + rnd() * 0.12 }));
  const items = [
    ...stacks.map((s) => ({ kind: 'stack' as const, ...s })),
    ...loose.map((l) => ({ kind: 'loose' as const, ...l })),
  ].sort((a, b) => a.y - b.y);
  return (
    <svg viewBox="0 0 120 90" width={size} height={size * 0.75} className={className} style={style} role="img" aria-label="银行">
      <defs>
        <CoinDefs id={id} />
        <radialGradient id={`${id}-glow`} cx="50%" cy="60%" r="50%">
          <stop offset="0" stopColor={GOLD.light} stopOpacity={0.35} />
          <stop offset="1" stopColor={GOLD.light} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}-sh`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#000" stopOpacity={0.55} />
          <stop offset="1" stopColor="#000" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={60} cy={70} rx={56} ry={18} fill={`url(#${id}-sh)`} />
      <ellipse cx={60} cy={56} rx={58} ry={34} fill={`url(#${id}-glow)`} />
      {items.map((it, i) =>
        it.kind === 'stack' ? (
          <g key={i}>
            {Array.from({ length: it.h }, (_, j) => (
              <CoinShape key={j} id={id} cx={it.x + (((j * 37 + i * 11) % 7) - 3) * 0.25} cy={it.y - j * 2.6} r={10} tilt={0.42} thick={2.5} />
            ))}
          </g>
        ) : (
          <CoinShape key={i} id={id} cx={it.x} cy={it.y} r={8.4} tilt={it.tilt} thick={1.8} />
        ),
      )}
    </svg>
  );
}
