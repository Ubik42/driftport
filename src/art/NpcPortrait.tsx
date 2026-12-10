// NPC 对手肖像，npc_1..npc_8，mood 改变表情。
import type { ReactNode } from 'react';
import { GOLD, INK, useSvgId, type SizeProp } from './palette';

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
  /** 平静时眉头内侧下压量（皱眉人设）。 */
  browTilt?: number;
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
    const t = s.browTilt ?? 0;
    out.push(<path key="b" d={`M${lx - bw} ${by - t} Q${lx} ${by - 0.8} ${lx + bw} ${by + 0.2 + t} M${rx - bw} ${by + 0.2 + t} Q${rx} ${by - 0.8} ${rx + bw} ${by - t}`} fill="none" stroke={brow} strokeWidth={1.4 + t * 0.2} strokeLinecap="round" />);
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

// ---------- 8 位 NPC（按 src/content/portrait-briefs.md） ----------

const NPCS: Record<string, NpcDef> = {
  // 贾斛：矮胖老人、银白八字胡、金边单片眼镜、低顶毡帽、深棕呢外套金线云纹、三枚戒指、黄铜小秤与钥匙
  npc_1: {
    name: '贾斛',
    bg: ['#C9A227', '#4a3608'],
    skin: '#e6b48e',
    draw: (mood) => (
      <g>
        {/* 圆胖身躯 */}
        <path d="M4 104 C4 80 22 70 50 70 C78 70 96 80 96 104 Z" fill="#5a3a22" {...L} />
        <path d="M18 92 q4 -4 8 0 q4 -4 8 0 M66 92 q4 -4 8 0 q4 -4 8 0" fill="none" stroke={GOLD.base} strokeWidth={0.9} />
        <path d="M40 72 L50 88 L60 72" fill="#efe6d0" stroke={GOLD.dark} strokeWidth={0.6} />
        <circle cx={50} cy={92} r={1.2} fill={GOLD.light} />
        <circle cx={50} cy={98} r={1.2} fill={GOLD.light} />
        {/* 黄铜小秤与钥匙 */}
        <g transform="translate(0 -6)">
        <g stroke={GOLD.light} strokeWidth={0.8} fill="none">
          <path d="M70 86 L70 92 M64 92 L76 92 M64 92 L62 97 M64 92 L66 97 M76 92 L74 97 M76 92 L78 97" />
        </g>
        <path d="M61 97 Q64 99.5 67 97 Z M73 97 Q76 99.5 79 97 Z" fill={GOLD.base} />
        <g stroke="#cfd4de" strokeWidth={0.8} fill="none">
          <circle cx={30} cy={90} r={2.2} />
          <path d="M28.6 91.6 L25 98 M31.4 91.8 L33 98.4 M30 92.2 L30 99" />
        </g>
        {/* 戴三枚戒指的手 */}
        <ellipse cx={40} cy={94} rx={7} ry={5} fill="#e6b48e" stroke="#7a4a2a" strokeWidth={0.6} />
        <path d="M35 92 L45 92 M35 95 L45 95" stroke="#b07a52" strokeWidth={0.5} />
        <circle cx={36.5} cy={92} r={1.2} fill={GOLD.light} stroke={GOLD.dark} strokeWidth={0.4} />
        <circle cx={40} cy={91.6} r={1.3} fill="#d34b5a" stroke={GOLD.base} strokeWidth={0.5} />
        <circle cx={43.5} cy={92} r={1.2} fill="#4fb6a0" stroke={GOLD.base} strokeWidth={0.5} />
        </g>
        {/* 圆脸 */}
        <HeadShape skin="#e6b48e" cy={52} rx={18} ry={17} />
        <ellipse cx={37} cy={58} rx={3.4} ry={2} fill="#e07a6a" opacity={0.35} />
        <ellipse cx={63} cy={58} rx={3.4} ry={2} fill="#e07a6a" opacity={0.35} />
        <Face s={{ lid: '#e6b48e', eyeY: 50, eyeDX: 6.5, eyeR: 1.7, browGap: 4.6, mouthY: 63.5, mouthW: 6, iris: '#3a2a14', browColor: '#e8e6e0', ink: '#2a1508' }} mood={mood} />
        <path d="M50 52 Q47.5 57 50 58.5 Q52.5 57 50 52" fill="#d49a72" />
        {/* 银白八字胡 */}
        <path d="M50 59.5 C46 58 40 58 36 61 C34 62.5 31 62 30 59 C30 64 36 66 41 63.5 C45 62 48 61.5 50 61.5 C52 61.5 55 62 59 63.5 C64 66 70 64 70 59 C69 62 66 62.5 64 61 C60 58 54 58 50 59.5 Z" fill="#eceae4" stroke={GOLD.dark} strokeWidth={0.5} />
        {/* 金边单片眼镜 */}
        <circle cx={56.5} cy={50} r={4.2} fill="#dfefff" fillOpacity={0.18} stroke={GOLD.light} strokeWidth={1.2} />
        <path d="M60.5 52 Q66 62 64 72" fill="none" stroke={GOLD.light} strokeWidth={0.5} strokeDasharray="1 1" />
        {/* 低顶毡帽 */}
        <ellipse cx={50} cy={38} rx={24} ry={4.4} fill="#3a2618" {...L} />
        <path d="M35 38 Q34 24 50 23 Q66 24 65 38 Z" fill="#4a3020" {...L} />
        <path d="M35.4 34 Q50 31 64.6 34 L64.8 37 Q50 34.6 35.2 37 Z" fill={GOLD.base} />
      </g>
    ),
  },
  // 岳铮：方脸、灰寸头、左眉断疤、左臂黄铜义肢、褪色红军大衣、一排勋章、拄铁门闩
  npc_2: {
    name: '岳铮',
    bg: ['#B23A3A', '#3a0c0c'],
    skin: '#c99a74',
    draw: (mood) => (
      <g>
        {/* 铁门闩手杖 */}
        <rect x={77} y={30} width={4.4} height={76} rx={1} fill="#5c6274" stroke="#2a2e3a" strokeWidth={0.6} />
        <rect x={72} y={26} width={14} height={6} rx={1.2} fill="#6c7386" stroke="#2a2e3a" strokeWidth={0.6} />
        <circle cx={74.5} cy={29} r={0.9} fill="#a8b0c2" />
        <circle cx={83.5} cy={29} r={0.9} fill="#a8b0c2" />
        {/* 方肩旧红大衣 */}
        <path d="M6 104 L8 82 Q10 74 24 72 L76 72 Q90 74 92 82 L94 104 Z" fill="#9a4a42" {...L} />
        <path d="M42 72 L42 104 M58 72 L58 104" stroke="#7a3430" strokeWidth={1} />
        <path d="M38 70 L50 80 L62 70 L62 74 L50 84 L38 74 Z" fill="#7a3430" stroke={GOLD.dark} strokeWidth={0.6} />
        {/* 勋章一排 */}
        {[26, 31, 36].map((x, i) => (
          <g key={x}>
            <rect x={x - 1.6} y={82} width={3.2} height={3} fill={['#3a6ab0', '#e0c050', '#4fa070'][i]} />
            <circle cx={x} cy={88} r={1.7} fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.4} />
          </g>
        ))}
        {/* 黄铜机械左臂（观者右侧）握门闩 */}
        <path d="M66 78 C72 78 76 84 76 92 L80 92 L80 104 L68 104 L68 92 Q66 84 64 82 Z" fill={GOLD.copper} {...L} />
        <path d="M68 92 L80 92" stroke={GOLD.copperDark} strokeWidth={1} />
        <circle cx={72} cy={86} r={1.3} fill={GOLD.light} />
        <rect x={74.6} y={78} width={9} height={6} rx={2} fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.6} />
        <path d="M76.5 78 L76.5 84 M79 78 L79 84 M81.5 78 L81.5 84" stroke={GOLD.dark} strokeWidth={0.5} />
        {/* 方脸 */}
        <path d="M43 60 L43 72 L57 72 L57 60 Z" fill="#b8896a" />
        <path d="M34 36 L66 36 L66 58 Q66 68 56 70 L44 70 Q34 68 34 58 Z" fill="#c99a74" stroke="#3a2010" strokeWidth={0.6} strokeOpacity={0.5} />
        <ellipse cx={34} cy={50} rx={2.4} ry={4} fill="#c99a74" stroke="#3a2010" strokeWidth={0.5} strokeOpacity={0.5} />
        <ellipse cx={66} cy={50} rx={2.4} ry={4} fill="#c99a74" stroke="#3a2010" strokeWidth={0.5} strokeOpacity={0.5} />
        {/* 灰色短寸头 */}
        <path d="M33.6 42 L33.6 34 Q34 27 50 27 Q66 27 66.4 34 L66.4 42 L64 38 L36 38 Z" fill="#8a8c92" stroke="#4a4c52" strokeWidth={0.6} />
        <Face s={{ lid: '#c99a74', eyeY: 49, eyeDX: 7, eyeR: 1.8, browGap: 4.2, mouthY: 63, mouthW: 8, iris: '#3a2a1a', browColor: '#5a5c62', ink: '#1e1208', browTilt: 1.4 }} mood={mood} />
        {/* 左眉断疤 */}
        <path d="M58 41 L55 48" stroke="#7a3a2a" strokeWidth={1.1} strokeLinecap="round" />
        <path d="M50 51 L48 57 L51.5 57.5" fill="none" stroke="#7a5034" strokeWidth={0.9} />
        <path d="M40 66 Q50 70 60 66" fill="none" stroke="#9a7050" strokeWidth={0.6} opacity={0.6} />
      </g>
    ),
  },
  // 柳缈：瘦高、银灰长发半束、珍珠白半面具遮左脸、层层薄纱斗篷、雾灯、诗稿
  npc_3: {
    name: '柳缈',
    bg: ['#8C7BB8', '#241a40'],
    skin: '#f0dcd0',
    draw: (mood, id) => (
      <g>
        <defs>
          <radialGradient id={`${id}-lamp`}>
            <stop offset="0" stopColor="#e6f6ff" />
            <stop offset="1" stopColor="#bfe0ff" stopOpacity={0} />
          </radialGradient>
        </defs>
        {/* 后发 */}
        <path d="M34 40 C30 60 30 80 34 96 L44 96 L44 50 Z M66 40 C70 60 70 80 66 96 L56 96 L56 50 Z" fill="#b9bcc8" stroke="#8a8ea0" strokeWidth={0.6} />
        {/* 纱斗篷层 */}
        <path d="M14 106 C18 86 30 74 50 72 C70 74 82 86 86 106 Z" fill="#6a5a94" {...L} />
        <path d="M10 106 C16 92 26 84 36 80 C30 90 28 98 30 106 Z" fill="#d8d0f0" opacity={0.45} />
        <path d="M90 106 C84 92 74 84 64 80 C70 90 72 98 70 106 Z" fill="#d8d0f0" opacity={0.45} />
        <path d="M24 106 C28 92 38 82 50 80 C62 82 72 92 76 106 Z" fill="#e6e0f6" opacity={0.35} />
        <path d="M44 74 L50 84 L56 74" fill="none" stroke={GOLD.base} strokeWidth={0.8} />
        {/* 细长脸 */}
        <path d="M45 62 L45 74 L55 74 L55 62 Z" fill="#e0c8ba" />
        <HeadShape skin="#f0dcd0" cy={50} rx={12} ry={18} />
        {/* 半束发顶 */}
        <path d="M37 46 C36 30 44 27 50 27 C56 27 64 30 63 46 C60 38 56 35 50 35 C44 35 40 38 37 46 Z" fill="#c8ccd8" stroke="#8a8ea0" strokeWidth={0.6} />
        <path d="M38 44 C35 52 35 60 37 66 L39 48 Z" fill="#c8ccd8" />
        <ellipse cx={50} cy={27} rx={4} ry={3} fill="#c8ccd8" stroke="#8a8ea0" strokeWidth={0.6} />
        <path d="M46 28 L54 26" stroke={GOLD.base} strokeWidth={0.9} />
        <Face s={{ lid: '#f0dcd0', eyeY: 49, eyeDX: 5.4, eyeR: 1.8, mouthY: 60.5, mouthW: 6, iris: '#6a5aa0', ink: '#2a1a30', browColor: '#8a8ea0', blush: '#e8a0b0' }} mood={mood} />
        <path d="M49.5 51 L48.4 55.5 L50.5 55.8" fill="none" stroke="#c4a094" strokeWidth={0.6} />
        {/* 珍珠白半面具（遮左脸，观者右侧） */}
        <path d="M50 31.6 C58 31.6 62.6 38 62.6 46 C62.6 56 60 64 50.4 67.6 Q52 60 50.6 56 Q51.6 50 50 31.6 Z" fill="#f6f2ea" stroke={GOLD.light} strokeWidth={0.9} />
        <path d="M52.6 49 Q55.4 47 58.2 49 Q55.4 50.6 52.6 49 Z" fill="#1a1030" />
        <path d="M53 43.6 Q56 42 59 44" fill="none" stroke="#c8b8d8" strokeWidth={0.7} />
        <circle cx={58} cy={58} r={0.8} fill="#c8b8d8" />
        {/* 雾灯 */}
        <circle cx={22} cy={84} r={8} fill={`url(#${id}-lamp)`} opacity={0.8} />
        <path d="M22 74 L22 78" stroke={GOLD.base} strokeWidth={0.8} />
        <rect x={18.6} y={78} width={6.8} height={9} rx={2} fill="#dff0ff" stroke={GOLD.base} strokeWidth={0.8} />
        <path d="M18.6 81 L25.4 81 M18.6 84 L25.4 84" stroke={GOLD.dark} strokeWidth={0.4} />
        {/* 诗稿 */}
        <g transform="translate(0 -5) rotate(-14 74 92)">
          <rect x={66} y={86} width={16} height={10} fill="#f2ead6" stroke={GOLD.base} strokeWidth={0.6} />
          <rect x={64.6} y={85} width={2.6} height={12} rx={1.3} fill="#9a6a38" />
          <path d="M69 89 L79 89 M69 91.5 L77 91.5 M69 94 L78 94" stroke="#7a7090" strokeWidth={0.5} />
        </g>
      </g>
    ),
  },
  // 闻晷：瘦削老者、白须过胸编细辫、多层黄铜目镜、靛蓝星点长袍、背折叠星盘、手指沾墨
  npc_4: {
    name: '闻晷',
    bg: ['#3B4FA0', '#0c1238'],
    skin: '#dcb898',
    draw: (mood) => (
      <g>
        {/* 背后星盘圆环 */}
        <g transform="translate(50 46)">
          <circle r={34} fill="none" stroke={GOLD.base} strokeWidth={2.4} />
          <circle r={30} fill="none" stroke={GOLD.dark} strokeWidth={0.8} />
          {Array.from({ length: 24 }, (_, i) => (
            <line key={i} x1={0} y1={-34} x2={0} y2={i % 3 === 0 ? -29 : -31.5} stroke={GOLD.light} strokeWidth={0.7} transform={`rotate(${i * 15})`} />
          ))}
          <path d="M-34 0 L34 0" stroke={GOLD.dark} strokeWidth={0.8} transform="rotate(-20)" />
        </g>
        {/* 靛蓝长袍 */}
        <path d="M18 106 C20 86 32 76 50 74 C68 76 80 86 82 106 Z" fill="#26338a" {...L} />
        {[[28, 90], [36, 82], [68, 86], [74, 98], [32, 100], [62, 96]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={0.9} fill="#e8ecf6" />
        ))}
        <path d="M44 74 L50 82 L56 74" fill="none" stroke="#e8ecf6" strokeWidth={0.9} />
        {/* 瘦长脸 */}
        <path d="M45 60 L45 74 L55 74 L55 60 Z" fill="#c8a080" />
        <HeadShape skin="#dcb898" cy={49} rx={12.5} ry={18} />
        <path d="M38 40 C40 33 45 31 50 31 C55 31 60 33 62 40" fill="none" stroke="#efeeea" strokeWidth={2.4} strokeLinecap="round" />
        <path d="M44 38 Q47 36.5 50 38 M50 38 Q53 36.5 56 38" fill="none" stroke="#b08868" strokeWidth={0.5} />
        <Face s={{ lid: '#dcb898', eyeY: 48, eyeDX: 5.6, eyeR: 1.6, browGap: 5.2, mouthY: 59.5, mouthW: 5, iris: '#2a2a3a', browColor: '#efeeea', ink: '#2a1a10' }} mood={mood} />
        {/* 多层黄铜目镜 */}
        <path d="M37.6 48 L62.4 48" stroke="#3a2a1a" strokeWidth={1.2} />
        <circle cx={44.4} cy={48} r={4.4} fill="#cfe0ff" fillOpacity={0.22} stroke={GOLD.base} strokeWidth={1.4} />
        <circle cx={55.6} cy={48} r={4.4} fill="#cfe0ff" fillOpacity={0.22} stroke={GOLD.base} strokeWidth={1.4} />
        {/* 翻起的附加镜片 */}
        <g>
          <circle cx={44.4} cy={39} r={3.2} fill="#a8d0ff" fillOpacity={0.5} stroke={GOLD.light} strokeWidth={1} />
          <circle cx={55.6} cy={37.6} r={2.6} fill="#ffd27a" fillOpacity={0.5} stroke={GOLD.light} strokeWidth={1} />
          <path d="M44.4 42.2 L44.4 43.6 M55.6 40.2 L55.6 43.6" stroke={GOLD.dark} strokeWidth={0.8} />
        </g>
        {/* 白须编细辫过胸 */}
        <path d="M40 56 C40 62 44 66 50 66 C56 66 60 62 60 56 C57 60 54 61 50 61 C46 61 43 60 40 56 Z" fill="#efeeea" stroke={GOLD.dark} strokeWidth={0.4} />
        <path d="M47 64 L53 64 L52 96 L48 96 Z" fill="#efeeea" stroke={GOLD.dark} strokeWidth={0.4} />
        {[70, 76, 82, 88].map((y) => (
          <path key={y} d={`M47.6 ${y} Q50 ${y + 2.6} 52.4 ${y}`} fill="none" stroke="#b8b8b2" strokeWidth={0.6} />
        ))}
        <rect x={47} y={93} width={6} height={2} fill={GOLD.base} />
        {/* 沾墨手指 */}
        <ellipse cx={66} cy={89} rx={5.4} ry={4} fill="#dcb898" stroke="#7a5034" strokeWidth={0.5} />
        <path d="M62 86.6 L62 85 M64.6 85.8 L64.6 84.4 M67.2 85.8 L67.2 84.6" stroke="#1a1a3a" strokeWidth={1.4} strokeLinecap="round" />
      </g>
    ),
  },
  // 凌飒：少女、红褐短乱发、护目镜推额上、脸颊机油印、皮夹克肩章、长围巾、扳手罗盘
  npc_5: {
    name: '凌飒',
    bg: ['#E07A2E', '#4a1a08'],
    skin: '#f2d0b0',
    draw: (mood) => (
      <g>
        {/* 飘起的长围巾 */}
        <path d="M60 74 C72 70 84 62 96 58 C90 66 92 70 98 72 C86 76 74 80 62 82 Z" fill="#f2e6c8" stroke={GOLD.base} strokeWidth={0.7} />
        <path d="M76 68 L80 76 M86 64 L88 72" stroke="#d8c09a" strokeWidth={0.7} />
        {/* 皮夹克 */}
        <path d="M10 106 C12 86 26 76 50 76 C74 76 88 86 90 106 Z" fill="#7a4424" {...L} />
        <path d="M50 78 L46 106 M50 78 L54 106" stroke="#4a2614" strokeWidth={0.9} />
        {/* 肩章 */}
        <rect x={16} y={80} width={14} height={4} rx={1.4} fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.5} transform="rotate(-14 23 82)" />
        <rect x={70} y={80} width={14} height={4} rx={1.4} fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.5} transform="rotate(14 77 82)" />
        {/* 围巾领 */}
        <path d="M36 74 Q50 82 64 74 Q68 78 62 82 Q50 88 38 82 Q32 78 36 74 Z" fill="#f2e6c8" stroke={GOLD.base} strokeWidth={0.7} />
        {/* 腰间扳手与罗盘 */}
        <g transform="translate(0 -7) rotate(-30 26 98)">
          <rect x={24.6} y={92} width={2.8} height={12} fill="#9aa3b5" />
          <path d="M23 92 Q26 86 29 92 L27.6 92 L26 89.6 L24.4 92 Z" fill="#9aa3b5" />
        </g>
        <circle cx={72} cy={91} r={4} fill={GOLD.base} stroke={GOLD.light} strokeWidth={0.8} />
        <path d="M72 88 L73 91 L72 94 L71 91 Z" fill="#c0392b" />
        {/* 红褐短乱发 */}
        <path d="M33 54 C28 40 34 26 50 26 C66 26 72 40 67 54 L64 46 L60 50 L58 40 L52 44 L48 38 L44 44 L40 40 L38 50 L35 46 Z" fill="#9a3a1e" stroke={GOLD.dark} strokeWidth={0.6} />
        <HeadShape skin="#f2d0b0" cy={52} rx={13.5} ry={16} />
        <path d="M36.6 46 L40 38 L44 44 L48 37 L52 43 L58 38 L60 45 L64 40 L63.6 48 C60 42 55 40 50 40 C44 40 40 42 36.6 46 Z" fill="#9a3a1e" />
        <path d="M34 34 L30 30 M66 34 L70 29 M38 28 L36 23" stroke="#9a3a1e" strokeWidth={2} strokeLinecap="round" />
        {/* 护目镜推在额上 */}
        <path d="M35 40 Q50 33 65 40" fill="none" stroke="#3a2516" strokeWidth={2.2} />
        <circle cx={43.6} cy={36.6} r={4.6} fill="#9fe0f2" stroke={GOLD.base} strokeWidth={1.4} />
        <circle cx={56.4} cy={36.6} r={4.6} fill="#9fe0f2" stroke={GOLD.base} strokeWidth={1.4} />
        <path d="M41.4 35 L44 33.8 M54.2 35 L56.8 33.8" stroke="#fff" strokeWidth={0.8} strokeLinecap="round" />
        <Face s={{ lid: '#f2d0b0', eyeY: 50, eyeDX: 5.8, eyeR: 1.9, browGap: 4.4, mouthY: 59.5, mouthW: 7.5, iris: '#5a3a1a', browColor: '#7a2a14', blush: '#f08a6a' }} mood={mood} />
        {/* 虎牙 */}
        {mood === 'happy' && <path d="M52.6 59.2 L53.6 61.2 L54.4 59.2 Z" fill="#fff" />}
        {/* 机油印 */}
        <path d="M58 56 L64 54.6" stroke="#3a3030" strokeWidth={1.6} strokeLinecap="round" opacity={0.7} />
        <path d="M50 52 L49 55.5 L51 55.8" fill="none" stroke="#c49070" strokeWidth={0.7} />
      </g>
    ),
  },
  // 檀鸣：矮小老妇、白发盘髻插风铃簪、深笑纹、青绿宽袖袍飘纸符带、颈挂小铜铃、竹制风车杖
  npc_6: {
    name: '檀鸣',
    bg: ['#3A9E8C', '#0a3430'],
    skin: '#e2b896',
    draw: (mood) => (
      <g>
        {/* 竹风车杖 */}
        <rect x={19} y={30} width={2.6} height={76} fill="#c9b06a" stroke="#7a6a30" strokeWidth={0.5} />
        {[44, 60, 76, 92].map((y) => (
          <line key={y} x1={19} y1={y} x2={21.6} y2={y} stroke="#7a6a30" strokeWidth={0.8} />
        ))}
        <g transform="translate(20.3 28) rotate(15)">
          {[0, 90, 180, 270].map((a, i) => (
            <path key={a} d="M0 0 L0 -10 Q7 -8 0 0 Z" fill={['#f2e6c8', '#e85a4a', '#f2e6c8', '#4fb6a0'][i]} stroke={GOLD.dark} strokeWidth={0.4} transform={`rotate(${a})`} />
          ))}
          <circle r={1.3} fill={GOLD.base} />
        </g>
        {/* 纸符带 */}
        <path d="M70 70 C78 66 86 70 92 62 L94 66 C88 74 80 72 72 76 Z" fill="#f4ecd0" stroke={GOLD.dark} strokeWidth={0.4} />
        <path d="M30 80 C26 76 24 70 26 62 L29 62 C28 70 30 74 33 77 Z" fill="#f4ecd0" stroke={GOLD.dark} strokeWidth={0.4} />
        <path d="M80 69 L80 72 M86 67 L86 70" stroke="#c0392b" strokeWidth={0.6} />
        {/* 宽袖青绿袍（矮小：肩线偏低） */}
        <path d="M14 106 C16 90 30 80 50 80 C70 80 84 90 86 106 Z" fill="#2f8a78" {...L} />
        <path d="M14 106 C14 96 20 90 28 88 L32 106 Z M86 106 C86 96 80 90 72 88 L68 106 Z" fill="#4fb6a0" stroke={GOLD.base} strokeWidth={0.6} />
        <path d="M42 80 L50 90 L58 80" fill="none" stroke="#f2e6c8" strokeWidth={1.4} />
        {/* 小铜铃串 */}
        <path d="M40 80 Q50 88 60 80" fill="none" stroke={GOLD.dark} strokeWidth={0.6} />
        {[42, 46, 50, 54, 58].map((x, i) => (
          <circle key={x} cx={x} cy={82 + (i === 2 ? 4 : i % 2 ? 3 : 1)} r={1.4} fill={GOLD.copper} stroke={GOLD.light} strokeWidth={0.4} />
        ))}
        {/* 小头 */}
        <path d="M45 66 L45 80 L55 80 L55 66 Z" fill="#d2a684" />
        {/* 盘髻与风铃簪 */}
        <circle cx={50} cy={34} r={8} fill="#f0eeea" stroke="#b8b4ac" strokeWidth={0.6} />
        <path d="M58 30 L68 24" stroke={GOLD.base} strokeWidth={1} />
        <path d="M66 25 L66 29 M68 24 L68 27.6" stroke={GOLD.dark} strokeWidth={0.4} />
        <path d="M64.8 29 L67.2 29 L66.8 31 L65.2 31 Z M66.8 27.6 L69.2 27.6 L68.8 29.6 L67.2 29.6 Z" fill={GOLD.base} />
        <HeadShape skin="#e2b896" cy={55} rx={13} ry={14.5} />
        <path d="M37 52 C36 42 43 39 50 39 C57 39 64 42 63 52 C60 46 56 44 50 44 C44 44 40 46 37 52 Z" fill="#f0eeea" stroke="#b8b4ac" strokeWidth={0.6} />
        <Face s={{ lid: '#e2b896', eyeY: 54, eyeDX: 5.4, eyeR: 1.6, browGap: 4, mouthY: 62.5, mouthW: 5, iris: '#3a2a1a', browColor: '#e0ded8', ink: '#2a1508', blush: '#e88a7a' }} mood={mood} />
        {/* 深笑纹 */}
        <path d="M41.6 53 l-2.6 -1 M41.6 55 l-2.8 0.6 M58.4 53 l2.6 -1 M58.4 55 l2.8 0.6 M44 59.6 Q44 62 45.4 63.6 M56 59.6 Q56 62 54.6 63.6" fill="none" stroke="#9a6a4a" strokeWidth={0.6} />
      </g>
    ),
  },
  // 莫钉：魁梧光头、黑络腮胡编两股、皮围裙插钉与卷尺、前臂飞桥刺青、肩扛大铁锤、耳后炭笔
  npc_7: {
    name: '莫钉',
    bg: ['#8A6A4A', '#2a1a0c'],
    skin: '#c08a62',
    draw: (mood) => (
      <g>
        {/* 大铁锤（扛在观者左肩） */}
        <rect x={20} y={36} width={3.4} height={50} rx={1} fill="#8a5a32" stroke="#4a2a14" strokeWidth={0.5} transform="rotate(-18 22 60)" />
        <g transform="rotate(-18 22 60)">
          <rect x={11} y={26} width={22} height={11} rx={1.6} fill="#5c6274" stroke="#2a2e3a" strokeWidth={0.7} />
          <rect x={11} y={26} width={22} height={3} fill="#8a92a6" />
        </g>
        {/* 宽厚身躯 */}
        <path d="M2 106 C2 82 20 72 50 72 C80 72 98 82 98 106 Z" fill="#4a3a30" {...L} />
        {/* 皮围裙 */}
        <path d="M34 78 L66 78 L68 106 L32 106 Z" fill="#9a6a42" stroke={GOLD.dark} strokeWidth={0.8} />
        <rect x={38} y={86} width={24} height={9} fill="#7a5032" stroke="#5a3a22" strokeWidth={0.5} />
        {[41, 44, 47, 50].map((x) => (
          <path key={x} d={`M${x} 86 L${x} 82 M${x - 1} 82 L${x + 1} 82`} stroke="#b8c0cc" strokeWidth={0.8} />
        ))}
        <circle cx={57} cy={90.5} r={3.4} fill="#e8c040" stroke="#5a3a22" strokeWidth={0.6} />
        <path d="M60.4 90.5 L64 90.5" stroke="#e8c040" strokeWidth={1.4} />
        {/* 举锤的前臂与飞桥刺青 */}
        <path d="M12 84 C10 76 14 66 22 62 L30 66 C26 72 24 78 26 86 Z" fill="#c08a62" stroke="#5a3420" strokeWidth={0.6} />
        <path d="M15 76 Q20 70 26 74 M16 76 L16 79 M20.5 72.4 L20.5 76 M25 73.6 L25 77" fill="none" stroke="#2a4a7a" strokeWidth={0.8} />
        <ellipse cx={24} cy={62} rx={5} ry={4} fill="#c08a62" stroke="#5a3420" strokeWidth={0.6} />
        {/* 光头宽脸 */}
        <path d="M42 62 L42 74 L58 74 L58 62 Z" fill="#a8764e" />
        <HeadShape skin="#c08a62" cy={48} rx={17} ry={18} />
        <path d="M40 34 Q48 30 56 33" fill="none" stroke="#fff" strokeWidth={1.2} opacity={0.3} strokeLinecap="round" />
        {/* 耳后炭笔 */}
        <rect x={65} y={38} width={2} height={12} rx={0.6} fill="#2a2a2a" transform="rotate(20 66 44)" />
        {/* 黑络腮胡编两股 */}
        <path d="M33 46 C33 62 40 70 50 70 C60 70 67 62 67 46 C64 54 60 58 56 58 Q50 56 44 58 C40 58 36 54 33 46 Z" fill="#1e1a18" stroke={GOLD.dark} strokeWidth={0.5} />
        <path d="M42 66 L46 68 L45 86 L42 86 Z M58 66 L54 68 L55 86 L58 86 Z" fill="#1e1a18" />
        {[72, 77, 82].map((y) => (
          <path key={y} d={`M42.4 ${y} L45.6 ${y + 1.6} M54.4 ${y + 1.6} L57.6 ${y}`} stroke="#4a4440" strokeWidth={0.6} />
        ))}
        <rect x={42} y={85} width={4} height={2} fill={GOLD.copper} />
        <rect x={54} y={85} width={4} height={2} fill={GOLD.copper} />
        <Face s={{ lid: '#c08a62', eyeY: 46, eyeDX: 6.6, eyeR: 1.8, browGap: 4.2, mouthY: 61, mouthW: 7, iris: '#2a1a10', browColor: '#1e1a18', ink: '#1a0c04', browTilt: 0.6 }} mood={mood} />
        {mood === 'neutral' && <path d="M45 62.4 L46 61.4 M55 62.4 L54 61.4" stroke="#1a0c04" strokeWidth={1} strokeLinecap="round" />}
        <path d="M50 48 Q47 54 50 55.6 Q53 54 50 48" fill="#a8764e" />
      </g>
    ),
  },
  // 黎小满：黑齐耳短发一侧挑染紫红、嘴角痣、叼薄荷草茎、墨绿马甲短披风、铜钱耳坠、半开折扇
  npc_8: {
    name: '黎小满',
    bg: ['#C2417A', '#3a0a24'],
    skin: '#f2d6c4',
    draw: (mood) => (
      <g>
        {/* 短披风 */}
        <path d="M8 106 C10 86 24 76 50 75 C76 76 90 86 92 106 Z" fill="#3a4a3a" {...L} />
        <rect x={16} y={90} width={8} height={7} rx={1} fill="#4a5a4a" stroke={GOLD.dark} strokeWidth={0.5} />
        <rect x={76} y={90} width={8} height={7} rx={1} fill="#4a5a4a" stroke={GOLD.dark} strokeWidth={0.5} />
        {/* 墨绿紧身马甲 */}
        <path d="M34 78 L66 78 L64 106 L36 106 Z" fill="#1f4a3a" stroke={GOLD.base} strokeWidth={0.8} />
        <path d="M50 80 L50 106" stroke="#0e2a20" strokeWidth={0.8} />
        {[86, 92, 98].map((y) => (
          <circle key={y} cx={52.4} cy={y} r={0.9} fill={GOLD.light} />
        ))}
        <path d="M42 78 L50 86 L58 78" fill="#f4eee4" stroke={GOLD.dark} strokeWidth={0.5} />
        {/* 半开折扇 */}
        <g transform="translate(70 91)">
          <path d="M0 0 L-6 -20 A21 21 0 0 1 14 -16 Z" fill="#f4e6d0" stroke={GOLD.base} strokeWidth={0.8} />
          {[-12, 2, 16, 30].map((a) => (
            <line key={a} x1={0} y1={0} x2={0} y2={-20.8} stroke="#a87a52" strokeWidth={0.5} transform={`rotate(${a})`} />
          ))}
          <path d="M-2 -12 Q3 -15 8 -11" fill="none" stroke="#C2417A" strokeWidth={1} />
          <ellipse cx={1} cy={1} rx={4} ry={3} fill="#f2d6c4" stroke="#a07060" strokeWidth={0.5} />
        </g>
        <path d="M45 62 L45 76 L55 76 L55 62 Z" fill="#e2c0aa" />
        {/* 后发 */}
        <path d="M33 50 C31 34 40 27 50 27 C60 27 69 34 67 50 L67 62 L33 62 Z" fill="#14121c" stroke={GOLD.dark} strokeWidth={0.6} />
        <HeadShape skin="#f2d6c4" cy={50} rx={13.5} ry={16.5} />
        {/* 齐耳短发与挑染 */}
        <path d="M35 52 C34 36 42 31 50 31 C58 31 66 36 65 52 C62 42 58 40 52 40 L50 44 L48 40 C42 40 37 44 35 52 Z" fill="#14121c" />
        <path d="M33 50 L33 62 L37 62 L37 52 Z M67 50 L67 62 L63 62 L63 52 Z" fill="#14121c" />
        <path d="M58 33 C63 36 66 42 66.6 50 L66.6 61 L64 61 L64 50 C63 44 60.6 40 56 38.4 Z" fill="#b0306a" />
        {/* 铜钱耳坠 */}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <circle cx={35.4} cy={60 + i * 3.6} r={1.5} fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.4} />
            <rect x={34.9} y={59.5 + i * 3.6} width={1} height={1} fill={GOLD.dark} />
          </g>
        ))}
        <Face s={{ lid: '#f2d6c4', eyeY: 49, eyeDX: 5.6, eyeR: 1.8, mouthY: 59.5, mouthW: 6.5, iris: '#2a1a1a', browColor: '#14121c', ink: '#1a0a10', blush: '#f0a0a8' }} mood={mood} />
        {/* 嘴角痣与薄荷草茎 */}
        <circle cx={55.6} cy={61.6} r={0.7} fill="#2a1a1a" />
        <path d="M53 59.6 L66 55" stroke="#5aa860" strokeWidth={1.1} strokeLinecap="round" />
        <path d="M63 56 Q65 53 67.6 53.6 Q66 56 63 56 Z" fill="#7ac878" />
        <path d="M50 51 L49 55 L51 55.4" fill="none" stroke="#c49a8a" strokeWidth={0.6} />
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
        <g transform="translate(50 64) scale(1.12) translate(-50 -64)">{def ? def.draw(mood, sid) : <Unknown />}</g>
      </g>
      <rect x={3} y={3} width={94} height={94} rx={14} fill="none" stroke={GOLD.base} strokeWidth={2} />
      <rect x={1} y={1} width={98} height={98} rx={16} fill="none" stroke={GOLD.dark} strokeWidth={0.8} />
    </svg>
  );
}
