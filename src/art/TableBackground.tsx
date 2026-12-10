// 全屏云海背景：夜空与星河、月、远中近三层浮岛剪影与灯火、偶尔飞过的飞艇、升空的天灯、多层漂移云海。
import type { CSSProperties } from 'react';
import { GOLD, INK, seededRandom, useSvgId } from './palette';

export interface TableBackgroundProps {
  /** 云层漂移动画，默认开启；系统设置 prefers-reduced-motion 时自动关闭。 */
  animated?: boolean;
  className?: string;
  style?: CSSProperties;
}

const CSS = `
.dp-tbg{position:absolute;inset:0;overflow:hidden;pointer-events:none;background:${INK.night}}
.dp-tbg>svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.dp-tbg .dp-cloud-layer{position:absolute;left:0;width:200%;display:block;will-change:transform}
.dp-tbg.dp-anim .dp-cloud-layer{animation:dp-drift linear infinite}
.dp-tbg.dp-anim .dp-l0{animation-duration:420s}
.dp-tbg.dp-anim .dp-l1{animation-duration:260s}
.dp-tbg.dp-anim .dp-l2{animation-duration:170s}
.dp-tbg.dp-anim .dp-l3{animation-duration:110s}
.dp-tbg.dp-anim .dp-twinkle{animation:dp-twinkle 4.6s ease-in-out infinite alternate}
.dp-tbg.dp-anim .dp-ship-a{animation:dp-ship-a 95s linear infinite;animation-delay:-20s}
.dp-tbg.dp-anim .dp-ship-b{animation:dp-ship-b 150s linear infinite;animation-delay:-100s}
.dp-tbg.dp-anim .dp-lantern{animation:dp-rise 38s linear infinite}
.dp-tbg.dp-anim .dp-flicker{animation:dp-flicker 3.2s ease-in-out infinite alternate}
.dp-tbg .dp-ship-a,.dp-tbg .dp-ship-b{transform:translateX(-400px)}
.dp-tbg:not(.dp-anim) .dp-ship-a{transform:translateX(980px)}
.dp-tbg:not(.dp-anim) .dp-lantern{display:none}
@keyframes dp-drift{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes dp-twinkle{from{opacity:.25}to{opacity:1}}
@keyframes dp-ship-a{0%{transform:translateX(-400px)}40%{transform:translateX(2000px)}100%{transform:translateX(2000px)}}
@keyframes dp-ship-b{0%{transform:translateX(2000px)}45%{transform:translateX(-400px)}100%{transform:translateX(-400px)}}
@keyframes dp-rise{0%{transform:translate(0,0);opacity:0}8%{opacity:1}85%{opacity:.9}100%{transform:translate(40px,-520px);opacity:0}}
@keyframes dp-flicker{from{opacity:.65}to{opacity:1}}
@media (prefers-reduced-motion: reduce){
.dp-tbg .dp-cloud-layer,.dp-tbg .dp-twinkle,.dp-tbg .dp-flicker{animation:none!important}
.dp-tbg .dp-ship-a{animation:none!important;transform:translateX(980px)}
.dp-tbg .dp-ship-b,.dp-tbg .dp-lantern{animation:none!important;display:none}
}
`;

/** 一条可横向平铺的云带（宽 2000，左右两半相同，便于无缝平移 -50%）。顶部受月光照亮。 */
function CloudBand({ seed, y, h, color, rim, opacity, puffs, layer }: { seed: number; y: number; h: number; color: string; rim: string; opacity: number; puffs: number; layer: number }) {
  const id = useSvgId(`cb${layer}`);
  const rnd = seededRandom(seed);
  const half: { x: number; r: number; dy: number; w: number }[] = [];
  for (let i = 0; i < puffs; i++) half.push({ x: (i / puffs) * 1000 + rnd() * 40, r: h * (0.2 + rnd() * 0.34), dy: rnd() * h * 0.32, w: 1.8 + rnd() * 1.4 });
  const all = [...half, ...half.map((p) => ({ ...p, x: p.x + 1000 })), ...half.slice(0, 2).map((p) => ({ ...p, x: p.x + 2000 }))];
  return (
    <svg viewBox={`0 0 2000 ${h * 2}`} preserveAspectRatio="none" className={`dp-cloud-layer dp-l${layer}`} style={{ top: `${y}%`, height: `${100 - y}%` }} aria-hidden>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={rim} />
          <stop offset="0.28" stopColor={color} />
          <stop offset="1" stopColor={color} />
        </linearGradient>
      </defs>
      <g opacity={opacity}>
        <rect x={0} y={h * 1.1} width={2000} height={h * 0.9} fill={color} />
        {all.map((p, i) => (
          <ellipse key={i} cx={p.x} cy={h + p.dy} rx={p.r * p.w} ry={p.r} fill={`url(#${id}-g)`} />
        ))}
      </g>
    </svg>
  );
}

/** 浮岛剪影：岩体倒锥 + 建筑 + 灯火。 */
function Isle({ x, y, s, fill, light, seed, beacon = false }: { x: number; y: number; s: number; fill: string; light: string; seed: number; beacon?: boolean }) {
  const rnd = seededRandom(seed);
  const blds = Array.from({ length: 5 }, (_, i) => ({ bx: -44 + i * 18 + rnd() * 6, w: 8 + rnd() * 8, h: 10 + rnd() * 26, roof: rnd() > 0.5 }));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-62 0 Q-30 -6 0 -4 Q34 -7 62 0 L50 10 L36 16 L28 34 L14 30 L4 58 L-6 36 L-20 40 L-30 20 L-46 14 Z" fill={fill} />
      {blds.map((b, i) => (
        <g key={i}>
          <rect x={b.bx} y={-b.h - 2} width={b.w} height={b.h} fill={fill} />
          {b.roof ? <path d={`M${b.bx - 1.5} ${-b.h - 2} L${b.bx + b.w / 2} ${-b.h - 10} L${b.bx + b.w + 1.5} ${-b.h - 2} Z`} fill={fill} /> : <rect x={b.bx + b.w / 2 - 1} y={-b.h - 8} width={2} height={6} fill={fill} />}
          <rect className={i % 2 ? 'dp-flicker' : undefined} style={{ animationDelay: `${i * 0.6}s` }} x={b.bx + b.w / 2 - 1.2} y={-b.h + 3} width={2.4} height={3} fill={light} />
          {b.h > 22 && <rect x={b.bx + b.w / 2 - 1.2} y={-b.h + 11} width={2.4} height={3} fill={light} opacity={0.7} />}
        </g>
      ))}
      {beacon && (
        <g>
          <rect x={48} y={-46} width={5} height={44} fill={fill} />
          <path d="M46 -46 L55 -46 L50.5 -54 Z" fill={fill} />
          <circle className="dp-flicker" cx={50.5} cy={-43} r={2.6} fill={light} />
        </g>
      )}
    </g>
  );
}

function Airship({ fill, light, scale = 1 }: { fill: string; light: string; scale?: number }) {
  return (
    <g transform={`scale(${scale})`}>
      <path d="M-46 0 Q-44 -15 -4 -15 Q38 -15 48 0 Q38 14 -4 14 Q-44 14 -46 0 Z" fill={fill} />
      <path d="M-40 -2 Q0 -6 44 -2" fill="none" stroke={light} strokeWidth={0.8} opacity={0.35} />
      <path d="M-46 0 L-60 -12 L-56 0 L-60 12 Z" fill={fill} />
      <path d="M-14 14 L-12 22 L14 22 L16 14 Z" fill={fill} />
      {[-8, -2, 4, 10].map((wx) => (
        <rect key={wx} x={wx} y={16.5} width={3} height={2.6} fill={light} />
      ))}
      <circle cx={48} cy={0} r={1.6} fill="#ff6a5a" />
      <path d="M16 20 L22 26 M-12 20 L-18 26" stroke={fill} strokeWidth={1} />
    </g>
  );
}

export function TableBackground({ animated = true, className, style }: TableBackgroundProps) {
  const id = useSvgId('tbg');
  const rnd = seededRandom(20261210);
  const stars = Array.from({ length: 150 }, () => ({ x: rnd() * 1600, y: Math.pow(rnd(), 1.4) * 520, r: 0.4 + Math.pow(rnd(), 3) * 1.6, tw: rnd() > 0.82, c: rnd() }));
  const bright = Array.from({ length: 9 }, () => ({ x: 60 + rnd() * 1480, y: 30 + rnd() * 300, s: 3 + rnd() * 4 }));
  const lanterns = Array.from({ length: 6 }, (_, i) => ({ x: 150 + rnd() * 1300, y: 640 + rnd() * 120, d: -i * 6.4 - rnd() * 4, s: 0.7 + rnd() * 0.6 }));
  const starColor = (c: number) => (c > 0.85 ? '#ffd9a0' : c > 0.6 ? '#cfe0ff' : '#f6f0dc');
  return (
    <div className={`dp-tbg${animated ? ' dp-anim' : ''}${className ? ` ${className}` : ''}`} style={style} aria-hidden>
      <style>{CSS}</style>
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#04061a" />
            <stop offset="0.3" stopColor="#0b1236" />
            <stop offset="0.55" stopColor="#1c2560" />
            <stop offset="0.72" stopColor="#3a3a7c" />
            <stop offset="0.86" stopColor="#6a5a8e" />
            <stop offset="1" stopColor="#8a6a86" />
          </linearGradient>
          <radialGradient id={`${id}-neb1`} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#6a5ac8" stopOpacity={0.28} />
            <stop offset="1" stopColor="#6a5ac8" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${id}-neb2`} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#3aa0c8" stopOpacity={0.16} />
            <stop offset="1" stopColor="#3aa0c8" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${id}-halo`} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#fff2cc" stopOpacity={0.45} />
            <stop offset="0.35" stopColor="#ffe8b8" stopOpacity={0.12} />
            <stop offset="1" stopColor="#ffe8b8" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${id}-moon`} cx="40%" cy="38%" r="65%">
            <stop offset="0" stopColor="#fffaea" />
            <stop offset="0.7" stopColor="#efe0bc" />
            <stop offset="1" stopColor="#c8b48a" />
          </radialGradient>
          <radialGradient id={`${id}-horizon`} cx="50%" cy="100%" r="70%">
            <stop offset="0" stopColor="#e0a078" stopOpacity={0.35} />
            <stop offset="1" stopColor="#e0a078" stopOpacity={0} />
          </radialGradient>
          <linearGradient id={`${id}-beam`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffe6a8" stopOpacity={0.3} />
            <stop offset="1" stopColor="#ffe6a8" stopOpacity={0} />
          </linearGradient>
          <radialGradient id={`${id}-lan`}>
            <stop offset="0" stopColor="#ffe3a0" />
            <stop offset="0.4" stopColor="#ff9a40" stopOpacity={0.7} />
            <stop offset="1" stopColor="#ff7a30" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect width={1600} height={900} fill={`url(#${id}-sky)`} />
        {/* 星河 */}
        <g transform="rotate(-18 800 260)">
          <ellipse cx={760} cy={240} rx={900} ry={90} fill={`url(#${id}-neb1)`} />
          <ellipse cx={520} cy={250} rx={380} ry={60} fill={`url(#${id}-neb2)`} />
          <ellipse cx={1040} cy={226} rx={300} ry={46} fill={`url(#${id}-neb2)`} />
        </g>
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={starColor(s.c)} opacity={0.35 + (i % 5) * 0.13} className={s.tw ? 'dp-twinkle' : undefined} style={s.tw ? { animationDelay: `${(i % 9) * 0.55}s` } : undefined} />
        ))}
        {bright.map((b, i) => (
          <g key={i} transform={`translate(${b.x} ${b.y})`} className={i % 3 === 0 ? 'dp-twinkle' : undefined} style={{ animationDelay: `${i * 0.8}s` }}>
            <path d={`M0 ${-b.s * 2.2} L${b.s * 0.22} 0 L0 ${b.s * 2.2} L${-b.s * 0.22} 0 Z M${-b.s * 2.2} 0 L0 ${b.s * 0.22} L${b.s * 2.2} 0 L0 ${-b.s * 0.22} Z`} fill="#fff6e0" opacity={0.75} />
            <circle r={b.s * 0.45} fill="#fff" />
          </g>
        ))}
        {/* 月 */}
        <circle cx={1270} cy={150} r={190} fill={`url(#${id}-halo)`} />
        <circle cx={1270} cy={150} r={44} fill={`url(#${id}-moon)`} />
        <g fill="#c8b48a" opacity={0.45}>
          <circle cx={1258} cy={140} r={7} />
          <circle cx={1284} cy={164} r={5} />
          <circle cx={1276} cy={128} r={3.4} />
          <circle cx={1250} cy={166} r={3} />
        </g>
        <path d="M1270 106 A44 44 0 0 1 1270 194 A30 44 0 0 0 1270 106 Z" fill="#1a1e44" opacity={0.28} />
        {/* 地平辉光 */}
        <ellipse cx={800} cy={900} rx={1100} ry={360} fill={`url(#${id}-horizon)`} />
        {/* 最远浮岛（偏蓝、小） */}
        <g opacity={0.5}>
          <Isle x={140} y={470} s={0.55} fill="#3e4480" light="#ffd9a0" seed={1} />
          <Isle x={690} y={440} s={0.42} fill="#3e4480" light="#ffd9a0" seed={2} />
          <Isle x={1500} y={430} s={0.5} fill="#3e4480" light="#ffd9a0" seed={3} />
        </g>
        {/* 远飞艇（反向，小） */}
        <g transform="translate(0 300)">
          <g className="dp-ship-b">
            <g transform="scale(-1 1)" opacity={0.55}>
              <Airship fill="#2e3266" light="#ffd987" scale={0.45} />
            </g>
          </g>
        </g>
      </svg>
      <CloudBand layer={0} seed={9} y={46} h={70} color="#3a3c7a" rim="#7a74b4" opacity={0.65} puffs={22} />
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden>
        {/* 中景浮岛与灯塔光束 */}
        <path d="M1166 318 L1600 250 L1600 360 Z" fill={`url(#${id}-beam)`} className="dp-flicker" />
        <g opacity={0.92}>
          <Isle x={300} y={500} s={1.25} fill="#262a5a" light={GOLD.light} seed={4} />
          <Isle x={1110} y={470} s={1.7} fill="#232656" light={GOLD.light} seed={5} beacon />
        </g>
        {/* 近飞艇：偶尔飞过 */}
        <g transform="translate(0 232)">
          <g className="dp-ship-a">
            <Airship fill="#1c1f48" light="#ffd987" scale={1.15} />
          </g>
        </g>
        {/* 天灯 */}
        {lanterns.map((l, i) => (
          <g key={i} transform={`translate(${l.x} ${l.y}) scale(${l.s})`}>
            <g className="dp-lantern" style={{ animationDelay: `${l.d}s` }}>
              <circle r={10} fill={`url(#${id}-lan)`} />
              <path d="M-2.6 -3 L2.6 -3 L2 3 L-2 3 Z" fill="#ffc870" />
            </g>
          </g>
        ))}
      </svg>
      <CloudBand layer={1} seed={1} y={56} h={80} color="#3c3d7c" rim="#8a84c0" opacity={0.85} puffs={18} />
      <CloudBand layer={2} seed={2} y={68} h={90} color="#34346e" rim="#a69ccc" opacity={0.88} puffs={15} />
      <CloudBand layer={3} seed={3} y={80} h={100} color="#262656" rim="#c4b8e0" opacity={0.92} puffs={12} />
    </div>
  );
}
