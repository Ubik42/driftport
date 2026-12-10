// 标题画面背景：夜空、星点、远岛灯火、三层云海、缓慢漂过的飞艇。纯 SVG + CSS 动画。
import { memo, useMemo } from 'react';

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 一条云带：多个椭圆团块拼成，宽度为视口两倍以便无缝平移。 */
function CloudBand({ seed, y, h, fill, opacity }: { seed: number; y: number; h: number; fill: string; opacity: number }) {
  const puffs = useMemo(() => {
    const r = mulberry(seed);
    const out: { cx: number; cy: number; rx: number; ry: number }[] = [];
    for (let x = -40; x < 1640; x += 38 + r() * 50) {
      out.push({ cx: x, cy: y + (r() - 0.5) * h * 0.5, rx: 60 + r() * 90, ry: h * (0.35 + r() * 0.4) });
    }
    return out;
  }, [seed, y, h]);
  return (
    <g opacity={opacity}>
      {puffs.map((p, i) => (
        <ellipse key={`h${i}`} cx={p.cx - p.rx * 0.08} cy={p.cy - 3} rx={p.rx} ry={p.ry} fill="#b9b2e6" opacity={0.35} />
      ))}
      {puffs.map((p, i) => (
        <ellipse key={i} cx={p.cx} cy={p.cy} rx={p.rx} ry={p.ry} fill={fill} />
      ))}
      <rect x={-40} y={y} width={1700} height={400} fill={fill} />
    </g>
  );
}

export function Airship({ scale = 1, lamp = '#ffcf7a' }: { scale?: number; lamp?: string }) {
  return (
    <svg viewBox="0 0 220 120" width={220 * scale} height={120 * scale} aria-hidden="true">
      <defs>
        <linearGradient id="dp-ship-env" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a3a5e" />
          <stop offset="0.55" stopColor="#2a2140" />
          <stop offset="1" stopColor="#140f24" />
        </linearGradient>
        <radialGradient id="dp-ship-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={lamp} stopOpacity="0.9" />
          <stop offset="1" stopColor={lamp} stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* 尾翼 */}
      <path d="M22 44 L4 22 L30 36 Z" fill="#20182f" />
      <path d="M22 56 L4 80 L30 64 Z" fill="#20182f" />
      {/* 气囊 */}
      <ellipse cx={104} cy={50} rx={86} ry={28} fill="url(#dp-ship-env)" />
      <path d="M30 50 Q104 30 188 50" stroke="#c99a4b" strokeWidth={1.2} fill="none" opacity={0.6} />
      <path d="M26 56 Q104 70 184 56" stroke="#c99a4b" strokeWidth={0.8} fill="none" opacity={0.4} />
      {[60, 90, 120, 150].map((x) => (
        <path key={x} d={`M${x} 24 Q${x + 6} 50 ${x} 76`} stroke="#000" strokeOpacity={0.25} fill="none" />
      ))}
      {/* 吊绳与吊舱 */}
      <path d="M80 76 L86 92 M128 76 L122 92" stroke="#6b5636" strokeWidth={1} />
      <rect x={82} y={90} width={44} height={13} rx={4} fill="#3a2418" stroke="#c99a4b" strokeWidth={1} />
      {[88, 98, 108, 118].map((x) => (
        <rect key={x} x={x} y={94} width={5} height={4} rx={1} fill={lamp} opacity={0.85} />
      ))}
      {/* 螺旋桨 */}
      <rect x={126} y={94} width={10} height={2} fill="#6b5636" />
      <ellipse cx={138} cy={95} rx={1.5} ry={7} fill="#c99a4b" opacity={0.7} className="dp-prop" />
      {/* 船灯 */}
      <circle cx={104} cy={108} r={14} fill="url(#dp-ship-glow)" className="dp-lamp" />
      <circle cx={104} cy={106} r={2} fill={lamp} />
    </svg>
  );
}

/** 云层：两份相同 SVG 并排，整体平移 -50% 实现无缝循环。 */
function CloudLayer({ cls, ...band }: { cls: string; seed: number; y: number; h: number; fill: string; opacity: number }) {
  return (
    <div className={`dp-cloud ${cls}`}>
      {[0, 1].map((k) => (
        <svg key={k} viewBox="0 0 1600 900" preserveAspectRatio="none">
          <CloudBand {...band} />
        </svg>
      ))}
    </div>
  );
}

function SkySceneBase({ dim = false }: { dim?: boolean }) {
  const stars = useMemo(() => {
    const r = mulberry(7);
    return Array.from({ length: 90 }, () => ({ x: r() * 1600, y: r() * 520, s: 0.4 + r() * 1.4, d: r() * 6, o: 0.3 + r() * 0.7 }));
  }, []);
  const isles = useMemo(
    () => [
      { x: 180, y: 470, s: 1.1, lights: 4 },
      { x: 1260, y: 440, s: 1.4, lights: 6 },
      { x: 860, y: 500, s: 0.7, lights: 3 },
      { x: 520, y: 520, s: 0.55, lights: 2 },
    ],
    [],
  );
  return (
    <div className={`dp-sky${dim ? ' is-dim' : ''}`} aria-hidden="true">
      <svg className="dp-sky-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="dp-sky-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#050816" />
            <stop offset="0.45" stopColor="#0e1530" />
            <stop offset="0.75" stopColor="#24264f" />
            <stop offset="1" stopColor="#3b2f55" />
          </linearGradient>
          <radialGradient id="dp-moon-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#f2d28a" stopOpacity="0.35" />
            <stop offset="0.4" stopColor="#c99a4b" stopOpacity="0.12" />
            <stop offset="1" stopColor="#c99a4b" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="dp-horizon" cx="50%" cy="100%" r="70%">
            <stop offset="0" stopColor="#e9b949" stopOpacity="0.22" />
            <stop offset="1" stopColor="#e9b949" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={1600} height={900} fill="url(#dp-sky-grad)" />
        <rect width={1600} height={900} fill="url(#dp-horizon)" />
        <circle cx={1220} cy={190} r={260} fill="url(#dp-moon-halo)" />
        <circle cx={1220} cy={190} r={46} fill="#f6e6bf" opacity={0.92} />
        <circle cx={1236} cy={178} r={44} fill="#0e1530" opacity={0.18} />
        <g>
          {stars.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#f4ecd6" opacity={s.o} className="dp-star" style={{ animationDelay: `${s.d}s` }} />
          ))}
        </g>
        {/* 远岛与灯火 */}
        {isles.map((is, i) => (
          <g key={i} transform={`translate(${is.x} ${is.y}) scale(${is.s})`} opacity={0.75}>
            <path d="M-80 0 Q-60 -18 -20 -22 Q20 -30 60 -16 Q84 -8 90 0 Q40 10 20 40 Q0 70 -10 40 Q-30 14 -80 0 Z" fill="#1b1838" />
            <path d="M-50 -18 L-50 -40 L-40 -48 L-30 -40 L-30 -20 Z M10 -26 L10 -56 L18 -64 L26 -56 L26 -24 Z" fill="#141230" />
            {Array.from({ length: is.lights }, (_, k) => (
              <circle key={k} cx={-50 + k * (100 / is.lights)} cy={-12 - (k % 2) * 8} r={1.6} fill="#ffcf7a" className="dp-star" style={{ animationDelay: `${k * 0.7}s` }} />
            ))}
          </g>
        ))}
      </svg>
      <div className="dp-ship dp-ship-far">
        <Airship scale={0.45} lamp="#ffd9a0" />
      </div>
      <div className="dp-ship dp-ship-near">
        <Airship scale={0.9} />
      </div>
      <CloudLayer cls="dp-cloud-3" seed={11} y={690} h={90} fill="#2c2b55" opacity={0.85} />
      <CloudLayer cls="dp-cloud-2" seed={23} y={760} h={110} fill="#3d3a6a" opacity={0.8} />
      <CloudLayer cls="dp-cloud-1" seed={37} y={830} h={120} fill="#56507f" opacity={0.75} />
      <div className="dp-sky-vignette" />
    </div>
  );
}

export const SkyScene = memo(SkySceneBase);
