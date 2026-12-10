// NPC 对手肖像，npc_1..npc_8，mood 改变表情。
import type { ReactNode } from 'react';
import { GOLD, INK, SUIT_COLORS, useSvgId, type SizeProp } from './palette';

export type NpcMood = 'neutral' | 'happy' | 'angry' | 'smug';

export interface NpcPortraitProps {
  id: string;
  size?: SizeProp;
  mood?: NpcMood;
  className?: string;
  title?: string;
}

const L = { stroke: GOLD.base, strokeWidth: 1, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

interface FaceSpec {
  cx?: number;
  eyeY: number;
  eyeDX: number;
  eyeR?: number;
  browGap?: number;
  mouthY: number;
  mouthW?: number;
  ink?: string;
  browColor?: string;
  iris?: string;
  /** 发光眼（云灵）：无眼白。 */
  glow?: string;
  blush?: string;
  /** 眼睑颜色（得意时半闭眼），通常等于肤色。 */
  lid?: string;
}

/** 通用五官：眉、眼、口随心情变化。 */
function Face({ s, mood }: { s: FaceSpec; mood: NpcMood }) {
  const cx = s.cx ?? 50;
  const ink = s.ink ?? '#2a1508';
  const brow = s.browColor ?? ink;
  const r = s.eyeR ?? 2;
  const ey = s.eyeY;
  const by = ey - (s.browGap ?? 4.8);
  const mw = s.mouthW ?? 7;
  const my = s.mouthY;
  const lx = cx - s.eyeDX;
  const rx = cx + s.eyeDX;
  const out: ReactNode[] = [];

  // 眉
  const bw = r * 1.7;
  if (mood === 'angry') {
    out.push(<path key="b" d={`M${lx - bw} ${by - 1.6} L${lx + bw} ${by + 1.2} M${rx + bw} ${by - 1.6} L${rx - bw} ${by + 1.2}`} stroke={brow} strokeWidth={1.8} strokeLinecap="round" />);
  } else if (mood === 'happy') {
    out.push(<path key="b" d={`M${lx - bw} ${by + 0.4} Q${lx} ${by - 2.2} ${lx + bw} ${by + 0.2} M${rx - bw} ${by + 0.2} Q${rx} ${by - 2.2} ${rx + bw} ${by + 0.4}`} fill="none" stroke={brow} strokeWidth={1.4} strokeLinecap="round" />);
  } else if (mood === 'smug') {
    out.push(<path key="b" d={`M${lx - bw} ${by + 0.6} L${lx + bw} ${by + 0.8} M${rx - bw} ${by - 0.4} Q${rx} ${by - 3} ${rx + bw} ${by - 1.6}`} fill="none" stroke={brow} strokeWidth={1.4} strokeLinecap="round" />);
  } else {
    out.push(<path key="b" d={`M${lx - bw} ${by} Q${lx} ${by - 0.8} ${lx + bw} ${by + 0.2} M${rx - bw} ${by + 0.2} Q${rx} ${by - 0.8} ${rx + bw} ${by}`} fill="none" stroke={brow} strokeWidth={1.4} strokeLinecap="round" />);
  }

  // 眼
  const eye = (x: number, k: string) => {
    if (mood === 'happy') {
      return <path key={k} d={`M${x - r * 1.2} ${ey + 0.6} Q${x} ${ey - r * 1.3} ${x + r * 1.2} ${ey + 0.6}`} fill="none" stroke={s.glow ?? ink} strokeWidth={1.4} strokeLinecap="round" />;
    }
    if (s.glow) {
      const ry = mood === 'smug' ? r * 0.55 : mood === 'angry' ? r * 0.75 : r * 1.1;
      return (
        <g key={k}>
          <ellipse cx={x} cy={ey} rx={r * 2.2} ry={r * 2} fill={s.glow} opacity={0.25} />
          <ellipse cx={x} cy={ey} rx={r * 0.9} ry={ry} fill={s.glow} />
          <ellipse cx={x} cy={ey} rx={r * 0.45} ry={ry * 0.55} fill="#fff" />
        </g>
      );
    }
    const pupilR = mood === 'angry' ? r * 0.6 : r * 0.78;
    return (
      <g key={k}>
        <ellipse cx={x} cy={ey} rx={r * 1.2} ry={r * 0.95} fill="#fbf6ec" stroke={ink} strokeWidth={0.6} />
        <circle cx={x} cy={ey + 0.1} r={pupilR} fill={s.iris ?? ink} />
        <circle cx={x} cy={ey + 0.1} r={pupilR * 0.5} fill={INK.line} />
        <circle cx={x + 0.5} cy={ey - 0.5} r={0.4} fill="#fff" />
        {mood === 'smug' && <path d={`M${x - r * 1.35} ${ey - 0.1} L${x + r * 1.35} ${ey - 0.1} L${x + r * 1.3} ${ey - r * 1.15} L${x - r * 1.3} ${ey - r * 1.15} Z`} fill={s.lid ?? '#d8b090'} />}
        {mood === 'smug' && <path d={`M${x - r * 1.3} ${ey - 0.1} L${x + r * 1.3} ${ey - 0.1}`} stroke={ink} strokeWidth={1} />}
        {mood === 'angry' && <path d={`M${x - r * 1.3} ${ey - r * 0.9} L${x + r * 1.3} ${ey - r * 0.3}`} transform={x > cx ? `scale(-1 1) translate(${-2 * x} 0)` : undefined} stroke={ink} strokeWidth={1} />}
      </g>
    );
  };
  out.push(eye(lx, 'el'), eye(rx, 'er'));

  // 口
  if (mood === 'happy') {
    out.push(<path key="m" d={`M${cx - mw / 2} ${my - 0.6} Q${cx} ${my + mw * 0.75} ${cx + mw / 2} ${my - 0.6} Z`} fill="#5a1e1e" stroke={ink} strokeWidth={0.8} strokeLinejoin="round" />);
    out.push(<path key="t" d={`M${cx - mw / 2 + 0.8} ${my - 0.2} L${cx + mw / 2 - 0.8} ${my - 0.2} L${cx + mw / 2 - 1.6} ${my + 1} L${cx - mw / 2 + 1.6} ${my + 1} Z`} fill="#fff" />);
  } else if (mood === 'angry') {
    out.push(<path key="m" d={`M${cx - mw / 2} ${my + 1.4} Q${cx} ${my - 1.6} ${cx + mw / 2} ${my + 1.4}`} fill="none" stroke={ink} strokeWidth={1.4} strokeLinecap="round" />);
  } else if (mood === 'smug') {
    out.push(<path key="m" d={`M${cx - mw / 2} ${my + 0.4} Q${cx + mw * 0.1} ${my + 1.4} ${cx + mw / 2} ${my - 1.6}`} fill="none" stroke={ink} strokeWidth={1.3} strokeLinecap="round" />);
  } else {
    out.push(<path key="m" d={`M${cx - mw / 2 + 0.6} ${my} Q${cx} ${my + 0.9} ${cx + mw / 2 - 0.6} ${my}`} fill="none" stroke={ink} strokeWidth={1.2} strokeLinecap="round" />);
  }
  if (s.blush && (mood === 'happy' || mood === 'smug')) {
    out.push(<ellipse key="bl1" cx={lx - 1} cy={ey + 5} rx={2.6} ry={1.4} fill={s.blush} opacity={0.5} />);
    out.push(<ellipse key="bl2" cx={rx + 1} cy={ey + 5} rx={2.6} ry={1.4} fill={s.blush} opacity={0.5} />);
  }
  if (mood === 'angry') {
    out.push(<path key="v" d={`M${rx + 6} ${by - 5} l1.6 1.6 m0 -1.6 l-1.6 1.6 M${rx + 8.4} ${by - 2.6} l1.4 1.4`} stroke="#e0463c" strokeWidth={1} strokeLinecap="round" />);
  }
  return <g>{out}</g>;
}

interface NpcDef {
  name: string;
  bg: [string, string];
  skin: string;
  draw: (mood: NpcMood, id: string) => ReactNode;
}

function HeadShape({ skin, cx = 50, cy = 50, rx = 15, ry = 18, ink = '#3a2010' }: { skin: string; cx?: number; cy?: number; rx?: number; ry?: number; ink?: string }) {
  return (
    <g>
      <ellipse cx={cx - rx + 0.5} cy={cy + 1} rx={2.6} ry={4} fill={skin} stroke={ink} strokeWidth={0.6} strokeOpacity={0.5} />
      <ellipse cx={cx + rx - 0.5} cy={cy + 1} rx={2.6} ry={4} fill={skin} stroke={ink} strokeWidth={0.6} strokeOpacity={0.5} />
      <path d={`M${cx - rx} ${cy - 2} C${cx - rx} ${cy - ry - 2} ${cx + rx} ${cy - ry - 2} ${cx + rx} ${cy - 2} C${cx + rx} ${cy + ry * 0.6} ${cx + rx * 0.45} ${cy + ry} ${cx} ${cy + ry} C${cx - rx * 0.45} ${cy + ry} ${cx - rx} ${cy + ry * 0.6} ${cx - rx} ${cy - 2} Z`} fill={skin} stroke={ink} strokeWidth={0.6} strokeOpacity={0.5} />
    </g>
  );
}

function Body({ fill, neck }: { fill: string; neck: string }) {
  return (
    <g>
      <path d="M43 62 L43 76 Q50 80 57 76 L57 62 Z" fill={neck} />
      <path d="M8 104 C10 84 26 74 50 74 C74 74 90 84 92 104 Z" fill={fill} {...L} />
    </g>
  );
}

// ---------- 8 位 NPC ----------

const NPCS: Record<string, NpcDef> = {
  // 老商妇：灰发高髻、金耳环、披肩
  npc_1: {
    name: '老商妇',
    bg: ['#d99a3a', '#5a3410'],
    skin: '#c48a5a',
    draw: (mood) => (
      <g>
        <Body fill="#7a2e3a" neck="#b47a4c" />
        <path d="M18 92 C26 78 40 76 50 86 C60 76 74 78 82 92 L82 104 L18 104 Z" fill={SUIT_COLORS.trade.base} {...L} />
        <path d="M26 96 L30 92 M36 96 L40 90 M60 90 L64 96 M70 92 L74 96" stroke={SUIT_COLORS.trade.dark} strokeWidth={0.8} />
        <circle cx={50} cy={20} r={8} fill="#c9c6c0" stroke={GOLD.dark} strokeWidth={0.6} />
        <path d="M44 18 L58 14" stroke={GOLD.base} strokeWidth={1.2} />
        <HeadShape skin="#c48a5a" cy={50} rx={15} ry={18} />
        <path d="M35 46 C34 30 44 26 50 26 C56 26 66 30 65 46 C62 38 58 34 50 34 C42 34 38 38 35 46 Z" fill="#c9c6c0" stroke={GOLD.dark} strokeWidth={0.6} />
        <Face s={{ lid: '#c48a5a', eyeY: 50, eyeDX: 6, mouthY: 60, mouthW: 7, blush: '#e07a6a', iris: '#4a2a14' }} mood={mood} />
        <path d="M40 54 l-2 1 M60 54 l2 1 M45 64 Q50 66 55 64" fill="none" stroke="#7a4a2a" strokeWidth={0.6} opacity={0.7} />
        <path d="M50 51 L48.6 56 L51 56.6" fill="none" stroke="#7a4a2a" strokeWidth={0.8} />
        <circle cx={35} cy={57} r={3} fill="none" stroke={GOLD.light} strokeWidth={1.3} />
        <circle cx={65} cy={57} r={3} fill="none" stroke={GOLD.light} strokeWidth={1.3} />
      </g>
    ),
  },
  // 羽族青年：羽冠、羽面纹、琥珀眼
  npc_2: {
    name: '羽族青年',
    bg: ['#2fb39a', '#0c3d3a'],
    skin: '#e3d6c4',
    draw: (mood) => (
      <g>
        {[-60, -40, -20, 0, 20, 40, 60].map((a, i) => (
          <path key={a} d="M50 34 C46 22 47 8 50 2 C53 8 54 22 50 34 Z" fill={i % 2 ? '#3aa7c9' : '#2fb39a'} stroke={GOLD.base} strokeWidth={0.6} transform={`rotate(${a} 50 38)`} />
        ))}
        <Body fill="#1d5a6a" neck="#d6c6b0" />
        {[24, 34, 44, 56, 66, 76].map((x, i) => (
          <path key={x} d={`M${x} 76 Q${x + 4} 86 ${x + 1} 94 Q${x - 3} 86 ${x} 76 Z`} fill={i % 2 ? '#3aa7c9' : '#5fd1b4'} stroke={GOLD.dark} strokeWidth={0.4} />
        ))}
        <HeadShape skin="#e3d6c4" cy={50} rx={14} ry={18} />
        {/* 羽面纹 */}
        <path d="M36 46 Q43 41 48 47 Q44 52 37 51 Z M64 46 Q57 41 52 47 Q56 52 63 51 Z" fill="#2c8fb0" opacity={0.8} />
        <path d="M35 56 l-4 2 l4 0 M65 56 l4 2 l-4 0" fill="#3aa7c9" stroke="#3aa7c9" strokeWidth={0.8} />
        <Face s={{ lid: '#e3d6c4', eyeY: 48, eyeDX: 6, mouthY: 61, mouthW: 6, iris: '#e3a21a' }} mood={mood} />
        {/* 喙状鼻 */}
        <path d="M50 50 L47 56 L50 57.5 L52.5 56 Z" fill="#e6a640" stroke={GOLD.dark} strokeWidth={0.5} />
      </g>
    ),
  },
  // 机械义眼老匠：光头、红胡、黄铜义眼与肩甲
  npc_3: {
    name: '铜眼匠人',
    bg: ['#b8703e', '#3a1a0a'],
    skin: '#e0b48c',
    draw: (mood) => (
      <g>
        <g transform="translate(78 24)" opacity={0.3} fill={GOLD.base}>
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={-2} y={-15} width={4} height={5} transform={`rotate(${i * 45})`} />
          ))}
          <circle r={11} />
          <circle r={4} fill="#3a1a0a" />
        </g>
        <Body fill="#4a3a2e" neck="#cfa07a" />
        <path d="M58 76 C70 72 86 78 90 96 L72 98 C70 88 66 82 58 80 Z" fill={GOLD.copper} {...L} />
        <path d="M64 80 L84 90 M70 76 L74 94" stroke={GOLD.copperDark} strokeWidth={0.8} />
        {[[66, 80], [76, 84], [84, 90]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={1.2} fill={GOLD.light} />
        ))}
        <path d="M54 66 Q62 72 66 80" fill="none" stroke="#8e98ad" strokeWidth={1.6} />
        <HeadShape skin="#e0b48c" cy={48} rx={16} ry={18} />
        <path d="M40 34 Q50 28 60 34" fill="none" stroke="#fff" strokeWidth={1} opacity={0.35} />
        {/* 胡须 */}
        <path d="M34 50 C34 66 42 74 50 74 C58 74 66 66 66 50 C62 58 58 60 54 60 Q50 58 46 60 C42 60 38 58 34 50 Z" fill="#c4522a" stroke={GOLD.dark} strokeWidth={0.6} />
        <Face s={{ lid: '#e0b48c', eyeY: 47, eyeDX: 6.5, mouthY: 63, mouthW: 7, iris: '#3a6a8a', browColor: '#c4522a' }} mood={mood} />
        {/* 义眼 */}
        <circle cx={56.5} cy={47} r={5.6} fill="#5a3a22" stroke={GOLD.base} strokeWidth={1.4} />
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          return <circle key={i} cx={56.5 + Math.cos(a) * 5.6} cy={47 + Math.sin(a) * 5.6} r={0.7} fill={GOLD.light} />;
        })}
        <circle cx={56.5} cy={47} r={3} fill={mood === 'angry' ? '#ff5a3a' : '#7ff0ff'} />
        <circle cx={56.5} cy={47} r={1.2} fill="#fff" />
        <path d="M61 45 L66 42" stroke={GOLD.base} strokeWidth={1.2} />
        <path d="M50 50 L48.4 55 L51 55.6" fill="none" stroke="#8a5a3a" strokeWidth={0.8} />
      </g>
    ),
  },
  // 云灵：云体、发光眼、星屑
  npc_4: {
    name: '云灵',
    bg: ['#4a5fd0', '#0c1240'],
    skin: '#e8f0ff',
    draw: (mood, id) => (
      <g>
        <defs>
          <radialGradient id={`${id}-cloud`} cx="45%" cy="35%" r="70%">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#a9bce8" />
          </radialGradient>
        </defs>
        {[[18, 24], [80, 18], [86, 46], [14, 52], [70, 30]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 2 ? 1 : 1.5} fill="#e6f4ff" opacity={0.9} />
        ))}
        {/* 上飘的发 */}
        <path d="M32 40 C26 26 30 12 40 8 C38 18 42 24 46 28 C46 16 52 8 60 6 C56 16 60 22 64 26 C68 18 74 16 78 18 C72 24 70 32 68 40 Z" fill="#c9d8ff" opacity={0.85} stroke="#e6f0ff" strokeWidth={0.6} />
        <path d="M14 104 C14 92 22 82 30 80 C28 74 36 70 42 74 C46 68 56 68 58 74 C64 70 72 74 70 80 C80 82 86 92 86 104 Z" fill={`url(#${id}-cloud)`} stroke={GOLD.light} strokeWidth={0.8} />
        <path d="M30 38 C28 28 38 22 44 26 C48 20 58 20 60 26 C68 24 74 32 70 40 C76 46 74 58 66 60 C66 70 56 74 50 70 C44 74 34 70 34 60 C26 58 24 46 30 38 Z" fill={`url(#${id}-cloud)`} stroke={GOLD.light} strokeWidth={0.9} />
        <Face s={{ lid: '#e8f0ff', eyeY: 48, eyeDX: 7, eyeR: 2.4, mouthY: 59, mouthW: 5, ink: '#3a4a8a', glow: '#3fd6ff', blush: '#9fb6ff' }} mood={mood} />
        <path d="M44 86 l2 -3 l2 3 l-2 3 Z M56 90 l1.4 -2 l1.4 2 l-1.4 2 Z" fill={GOLD.light} />
      </g>
    ),
  },
  // 女飞行员：红短发、雀斑、飞行帽护目镜、白围巾
  npc_5: {
    name: '飞艇驾驶员',
    bg: ['#e07a5a', '#3a1a4a'],
    skin: '#f2d2b4',
    draw: (mood) => (
      <g>
        <Body fill="#7a4a2a" neck="#e8c2a0" />
        <path d="M38 76 L44 96 L50 80 L56 96 L62 76 Z" fill="#5a3218" stroke={GOLD.dark} strokeWidth={0.6} />
        <path d="M34 74 Q50 84 66 74 Q70 78 64 82 Q50 90 36 82 Q30 78 34 74 Z" fill="#f4f0e6" stroke={GOLD.base} strokeWidth={0.7} />
        <path d="M64 80 Q76 82 86 74 Q80 84 70 88 Z" fill="#f4f0e6" stroke={GOLD.base} strokeWidth={0.6} />
        {/* 红发 */}
        <path d="M32 50 C30 32 40 24 50 24 C62 24 70 32 68 50 L66 62 L60 56 L40 56 L34 62 Z" fill="#c8452a" stroke={GOLD.dark} strokeWidth={0.6} />
        <HeadShape skin="#f2d2b4" cy={50} rx={14} ry={17} />
        {/* 飞行帽 */}
        <path d="M34 44 C34 28 66 28 66 44 Q58 38 50 38 Q42 38 34 44 Z" fill="#8a5a32" stroke={GOLD.base} strokeWidth={0.8} />
        <path d="M37 40 Q42 38 47 42 Q42 44 38 46 Z" fill="#c8452a" />
        <path d="M34 34 Q50 28 66 34" fill="none" stroke="#3a2516" strokeWidth={2} />
        <circle cx={43} cy={33} r={4.6} fill="#a6e2f5" stroke={GOLD.base} strokeWidth={1.3} />
        <circle cx={57} cy={33} r={4.6} fill="#a6e2f5" stroke={GOLD.base} strokeWidth={1.3} />
        <path d="M41 31.5 L43.5 30.5 M55 31.5 L57.5 30.5" stroke="#fff" strokeWidth={0.8} strokeLinecap="round" />
        <Face s={{ lid: '#f2d2b4', eyeY: 49, eyeDX: 6, mouthY: 59.5, mouthW: 6.5, iris: '#3a7a4a', browColor: '#a8341e', blush: '#f08a7a' }} mood={mood} />
        <g fill="#b8643a" opacity={0.7}>
          {[[40, 54], [42, 55.5], [44, 54.5], [56, 54.5], [58, 55.5], [60, 54]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={0.5} />
          ))}
        </g>
        <path d="M50 51 L49 55 L51 55.4" fill="none" stroke="#b07a5a" strokeWidth={0.7} />
      </g>
    ),
  },
  // 老星学者：深肤、长白须、星纹兜帽、圆镜
  npc_6: {
    name: '老星学者',
    bg: ['#5a73e6', '#10154a'],
    skin: '#7a4a30',
    draw: (mood) => (
      <g>
        <path d="M22 104 C18 70 24 30 50 20 C76 30 82 70 78 104 Z" fill="#1f2a6e" {...L} />
        <Body fill="#26338a" neck="#6a3e28" />
        <HeadShape skin="#7a4a30" cy={50} rx={14} ry={17} ink="#2a1508" />
        {/* 兜帽前沿 */}
        <path d="M32 62 C28 40 36 26 50 25 C64 26 72 40 68 62 C66 44 60 34 50 34 C40 34 34 44 32 62 Z" fill="#2a3890" stroke={GOLD.base} strokeWidth={1} />
        {[[38, 30], [62, 31], [70, 50], [30, 50]].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y - 2} L${x + 0.6} ${y - 0.6} L${x + 2} ${y} L${x + 0.6} ${y + 0.6} L${x} ${y + 2} L${x - 0.6} ${y + 0.6} L${x - 2} ${y} L${x - 0.6} ${y - 0.6} Z`} fill={GOLD.light} />
        ))}
        {/* 长须 */}
        <path d="M37 56 C38 78 44 92 50 96 C56 92 62 78 63 56 C60 61 56 62 53 61 Q50 60 47 61 C44 62 40 61 37 56 Z" fill="#eeeeea" stroke={GOLD.dark} strokeWidth={0.5} />
        <path d="M46 70 Q48 80 50 88 M54 70 Q52 80 50 88" fill="none" stroke="#c9c9c4" strokeWidth={0.6} />
        <Face s={{ lid: '#7a4a30', eyeY: 49, eyeDX: 6, mouthY: 62, mouthW: 6, iris: '#3a2010', browColor: '#eeeeea', ink: '#1a0c04' }} mood={mood} />
        <circle cx={44} cy={49} r={4.2} fill="#cfe0ff" fillOpacity={0.15} stroke={GOLD.light} strokeWidth={1} />
        <circle cx={56} cy={49} r={4.2} fill="#cfe0ff" fillOpacity={0.15} stroke={GOLD.light} strokeWidth={1} />
        <path d="M48.2 49 L51.8 49" stroke={GOLD.light} strokeWidth={0.8} />
        <circle cx={36} cy={57} r={1.4} fill={GOLD.light} />
      </g>
    ),
  },
  // 鹿角贵妇：玉色鹿角、黑发高挽、珍珠簪、紫高领
  npc_7: {
    name: '角冠贵妇',
    bg: ['#a05ad8', '#2a0f4a'],
    skin: '#f4e0d6',
    draw: (mood) => (
      <g>
        {/* 鹿角 */}
        <g fill="none" stroke="#bfe8d6" strokeWidth={2.6} strokeLinecap="round">
          <path d="M40 30 C36 24 31 21 26 14 M33 23 L25 23 M29.5 18.5 L32 12" />
          <path d="M60 30 C64 24 69 21 74 14 M67 23 L75 23 M70.5 18.5 L68 12" />
        </g>
        <g fill="none" stroke="#7fc8a8" strokeWidth={0.8} strokeLinecap="round">
          <path d="M40 30 C36 24 31 21 26 14 M60 30 C64 24 69 21 74 14" />
        </g>
        <Body fill="#5a2a8a" neck="#ead2c4" />
        <path d="M38 66 L38 78 Q50 84 62 78 L62 66 Q50 72 38 66 Z" fill="#7a3ab0" stroke={GOLD.base} strokeWidth={0.8} />
        <path d="M30 80 L38 70 L38 80 Z M70 80 L62 70 L62 80 Z" fill="#7a3ab0" stroke={GOLD.base} strokeWidth={0.6} />
        <circle cx={50} cy={86} r={2.4} fill={GOLD.light} stroke={GOLD.dark} strokeWidth={0.5} />
        {/* 黑发高挽 */}
        <path d="M34 50 C30 30 42 22 50 22 C58 22 70 30 66 50 C62 40 58 36 50 36 C42 36 38 40 34 50 Z" fill="#1a1230" stroke={GOLD.dark} strokeWidth={0.6} />
        <ellipse cx={50} cy={22} rx={9} ry={6} fill="#1a1230" stroke={GOLD.dark} strokeWidth={0.6} />
        <HeadShape skin="#f4e0d6" cy={51} rx={13.5} ry={17} />
        <path d="M37 48 C38 38 44 35 50 35 C56 35 62 38 63 48 C60 42 56 40 50 40 C44 40 40 42 37 48 Z" fill="#1a1230" />
        <circle cx={42} cy={21} r={1.6} fill="#f4f0ff" />
        <circle cx={58} cy={21} r={1.6} fill="#f4f0ff" />
        <path d="M58 21 L64 16" stroke={GOLD.light} strokeWidth={0.8} />
        <Face s={{ lid: '#f4e0d6', eyeY: 50, eyeDX: 5.8, mouthY: 60.5, mouthW: 5.5, iris: '#6a2a9a', ink: '#2a0a2a', blush: '#f0a0b8' }} mood={mood} />
        <path d="M43 51.8 l-1.5 1 M57 51.8 l1.5 1" stroke="#2a0a2a" strokeWidth={0.6} />
        <circle cx={57.5} cy={56} r={0.6} fill="#2a0a2a" />
        <path d="M49 52 L48.6 56 L50.6 56.2" fill="none" stroke="#c49a8a" strokeWidth={0.6} />
      </g>
    ),
  },
  // 石肤卫队长：灰蓝石肤、熔金裂纹、伤疤、红肩甲
  npc_8: {
    name: '石肤卫队长',
    bg: ['#d3463b', '#3a0a0a'],
    skin: '#8a94a8',
    draw: (mood) => (
      <g>
        <Body fill="#4a4f60" neck="#7a8498" />
        <path d="M6 100 C6 84 18 74 34 76 L36 90 C24 88 14 94 6 100 Z M94 100 C94 84 82 74 66 76 L64 90 C76 88 86 94 94 100 Z" fill={SUIT_COLORS.guard.base} {...L} />
        <path d="M14 90 L30 82 M86 90 L70 82" stroke={GOLD.light} strokeWidth={0.8} />
        <path d="M32 52 C30 34 38 26 50 26 C62 26 70 34 68 52 L68 58 C68 68 60 72 50 72 C40 72 32 68 32 58 Z" fill="#8a94a8" stroke="#3a3f50" strokeWidth={0.8} />
        <path d="M33 46 C34 32 66 32 67 46 Q60 38 50 38 Q40 38 33 46 Z" fill="#4a4f60" />
        {/* 熔金裂纹 */}
        <path d="M36 60 L40 63 L39 67 M62 36 L58 40 L60 43 M64 60 L61 64" fill="none" stroke="#ffb347" strokeWidth={0.9} strokeLinecap="round" />
        <path d="M54 42 L60 58" stroke="#5a2a2a" strokeWidth={1.4} strokeLinecap="round" opacity={0.8} />
        <Face s={{ lid: '#8a94a8', eyeY: 50, eyeDX: 7, mouthY: 63, mouthW: 9, iris: '#ff8a3a', ink: '#1a1c28', browColor: '#3a3f50' }} mood={mood} />
        <path d="M50 51 L47.5 57 L52 57.5" fill="none" stroke="#3a3f50" strokeWidth={1} />
        <path d="M40 68 L41 65 L43 68 M60 68 L59 65 L57 68" fill="#f4f0e6" />
      </g>
    ),
  },
};

export const NPC_IDS: string[] = Object.keys(NPCS);
export const NPC_ART_NAMES: Record<string, string> = Object.fromEntries(Object.entries(NPCS).map(([k, v]) => [k, v.name]));

/** 未知 id 的占位剪影。 */
function Unknown() {
  return (
    <g>
      <path d="M10 104 C12 84 28 74 50 74 C72 74 88 84 90 104 Z" fill={INK.mid} {...L} />
      <ellipse cx={50} cy={48} rx={15} ry={18} fill={INK.mid} {...L} />
      <text x={50} y={55} textAnchor="middle" fontSize={18} fill={GOLD.light} fontFamily="serif">?</text>
    </g>
  );
}

export function NpcPortrait({ id, size = 96, mood = 'neutral', className, title }: NpcPortraitProps) {
  const sid = useSvgId(`npc-${id}`);
  const def = NPCS[id];
  const bg = def?.bg ?? [INK.haze, INK.night];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} role="img" aria-label={title ?? def?.name ?? id}>
      <defs>
        <radialGradient id={`${sid}-bg`} cx="50%" cy="35%" r="70%">
          <stop offset="0" stopColor={bg[0]} />
          <stop offset="1" stopColor={bg[1]} />
        </radialGradient>
        <clipPath id={`${sid}-clip`}>
          <rect x={3} y={3} width={94} height={94} rx={14} />
        </clipPath>
      </defs>
      <rect x={1} y={1} width={98} height={98} rx={16} fill={INK.night} />
      <g clipPath={`url(#${sid}-clip)`}>
        <rect x={0} y={0} width={100} height={100} fill={`url(#${sid}-bg)`} />
        <path d="M0 78 Q25 70 50 76 T100 74 L100 100 L0 100 Z" fill="#fff" opacity={0.06} />
        <g transform="translate(50 70) scale(1.2) translate(-50 -70)">{def ? def.draw(mood, sid) : <Unknown />}</g>
      </g>
      <rect x={3} y={3} width={94} height={94} rx={14} fill="none" stroke={GOLD.base} strokeWidth={2} />
      <rect x={1} y={1} width={98} height={98} rx={16} fill="none" stroke={GOLD.dark} strokeWidth={0.8} />
    </svg>
  );
}
