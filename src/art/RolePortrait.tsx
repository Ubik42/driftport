// 8 个角色的半身肖像徽记。
import type { ReactNode } from 'react';
import type { RoleId } from '../engine/types';
import { GOLD, INK, MIST, SUIT_COLORS, useSvgId, type SizeProp } from './palette';

export interface RolePortraitProps {
  role: RoleId;
  size?: SizeProp;
  /** 被雾封：去饱和并叠加雾效。 */
  silenced?: boolean;
  className?: string;
  title?: string;
}

interface RoleMeta {
  name: string;
  nameEn: string;
  bg: string;
  bgLight: string;
}

export const ROLE_ART_META: Record<RoleId, RoleMeta> = {
  mistwalker: { name: '雾行者', nameEn: 'Mistwalker', bg: '#2e2c5a', bgLight: '#7672b8' },
  broker: { name: '掮客', nameEn: 'Broker', bg: '#4a1d38', bgLight: '#a8487a' },
  cartographer: { name: '织图师', nameEn: 'Cartographer', bg: '#163f56', bgLight: '#3f9cc4' },
  harbormaster: { name: '港督', nameEn: 'Harbormaster', bg: '#5e3c0a', bgLight: SUIT_COLORS.trade.base },
  oracle: { name: '风祭司', nameEn: 'Oracle', bg: '#0d4a40', bgLight: SUIT_COLORS.shrine.base },
  scholar: { name: '学者', nameEn: 'Scholar', bg: '#1a2266', bgLight: SUIT_COLORS.academy.base },
  engineer: { name: '营造师', nameEn: 'Engineer', bg: '#53260e', bgLight: '#d07a36' },
  warden: { name: '守望官', nameEn: 'Warden', bg: '#4f0f0c', bgLight: SUIT_COLORS.guard.base },
};

const L = { stroke: GOLD.base, strokeWidth: 1, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const FACE_INK = '#2a1508';
const SKIN = { light: '#efcfae', mid: '#d29a6a', tan: '#b77a4c', deep: '#7c4a2d' };

function Shoulders({ fill }: { fill: string }) {
  return <path d="M10 102 C12 82 28 71 50 71 C72 71 88 82 90 102 Z" fill={fill} {...L} />;
}

function Neck({ skin }: { skin: string }) {
  return <path d="M43 58 L43 72 Q50 77 57 72 L57 58 Z" fill={skin} stroke={FACE_INK} strokeWidth={0.6} strokeOpacity={0.35} />;
}

function Head({ skin, cy = 47, rx = 13, ry = 15 }: { skin: string; cy?: number; rx?: number; ry?: number }) {
  return (
    <g>
      <ellipse cx={50 - rx + 0.5} cy={cy + 1} rx={2.4} ry={3.6} fill={skin} stroke={FACE_INK} strokeWidth={0.5} strokeOpacity={0.4} />
      <ellipse cx={50 + rx - 0.5} cy={cy + 1} rx={2.4} ry={3.6} fill={skin} stroke={FACE_INK} strokeWidth={0.5} strokeOpacity={0.4} />
      <ellipse cx={50} cy={cy} rx={rx} ry={ry} fill={skin} stroke={FACE_INK} strokeWidth={0.6} strokeOpacity={0.45} />
    </g>
  );
}

function OpenEyes({ y = 48, dx = 5.2 }: { y?: number; dx?: number }) {
  return (
    <g fill={FACE_INK}>
      <ellipse cx={50 - dx} cy={y} rx={1.5} ry={1.9} />
      <ellipse cx={50 + dx} cy={y} rx={1.5} ry={1.9} />
      <circle cx={50 - dx + 0.5} cy={y - 0.6} r={0.45} fill="#fff" />
      <circle cx={50 + dx + 0.5} cy={y - 0.6} r={0.45} fill="#fff" />
    </g>
  );
}

function Brows({ y = 43.5, dx = 5.2, tilt = 0, color = FACE_INK }: { y?: number; dx?: number; tilt?: number; color?: string }) {
  return (
    <g stroke={color} strokeWidth={1.2} strokeLinecap="round">
      <line x1={50 - dx - 2.6} y1={y - tilt} x2={50 - dx + 2.4} y2={y + tilt} />
      <line x1={50 + dx - 2.4} y1={y + tilt} x2={50 + dx + 2.6} y2={y - tilt} />
    </g>
  );
}

function Star({ x, y, r, fill = GOLD.light, opacity = 1 }: { x: number; y: number; r: number; fill?: string; opacity?: number }) {
  const d = `M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z`;
  return <path d={d} fill={fill} opacity={opacity} />;
}

// ---------- 各角色 ----------

function Mistwalker({ id }: { id: string }) {
  return (
    <g>
      <g fill={MIST.light} opacity={0.18}>
        <ellipse cx={22} cy={30} rx={18} ry={5} />
        <ellipse cx={80} cy={22} rx={16} ry={4} />
        <ellipse cx={74} cy={56} rx={20} ry={5} />
      </g>
      <Shoulders fill="#38366a" />
      <path d="M50 16 C69 16 78 34 76 58 C75 68 71 75 66 80 L34 80 C29 75 25 68 24 58 C22 34 31 16 50 16 Z" fill="#4c4a8a" {...L} />
      <path d="M50 16 Q47 23 50 29" fill="none" {...L} strokeWidth={0.8} />
      <path d="M50 29 C61 29 65 40 64 52 C63 61 57 67 50 67 C43 67 37 61 36 52 C35 40 39 29 50 29 Z" fill="#070918" stroke={GOLD.dark} strokeWidth={0.8} />
      <radialGradient id={`${id}-eye`}>
        <stop offset="0" stopColor="#d9f6ff" />
        <stop offset="1" stopColor="#7fd2ff" stopOpacity={0} />
      </radialGradient>
      <circle cx={44.5} cy={49} r={5} fill={`url(#${id}-eye)`} opacity={0.7} />
      <circle cx={55.5} cy={49} r={5} fill={`url(#${id}-eye)`} opacity={0.7} />
      <path d="M41.5 49 Q44.5 47 47.5 49 Q44.5 50.5 41.5 49 Z" fill="#e6fbff" />
      <path d="M52.5 49 Q55.5 47 58.5 49 Q55.5 50.5 52.5 49 Z" fill="#e6fbff" />
      {/* 面巾 */}
      <path d="M37 55 Q50 62 63 55 L62 62 Q50 70 38 62 Z" fill="#2c2a55" stroke={GOLD.dark} strokeWidth={0.7} />
      <circle cx={50} cy={80} r={3.2} fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.6} />
      <path d="M8 88 C20 80 30 92 44 86 C56 81 64 92 78 86 C86 83 92 86 96 88 L96 102 L4 102 Z" fill={MIST.light} opacity={0.35} />
      <path d="M14 94 C26 88 38 98 52 92 C64 87 76 97 90 92" fill="none" stroke={MIST.light} strokeWidth={1.4} opacity={0.6} strokeLinecap="round" />
    </g>
  );
}

function Broker() {
  const hat = '#22122a';
  return (
    <g>
      <Shoulders fill="#3a1d36" />
      <path d="M40 72 L50 90 L60 72 L56 71 L50 80 L44 71 Z" fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.6} />
      <path d="M30 76 L42 72 L48 96 Z M70 76 L58 72 L52 96 Z" fill="#5a2a4e" {...L} strokeWidth={0.8} />
      <Neck skin={SKIN.mid} />
      <Head skin={SKIN.mid} cy={49} />
      {/* 眼：眯起 */}
      <path d="M42 50 Q45 48.5 48 50" fill="none" stroke={FACE_INK} strokeWidth={1.3} strokeLinecap="round" />
      <path d="M52 50 Q55 48.5 58 50" fill="none" stroke={FACE_INK} strokeWidth={1.3} strokeLinecap="round" />
      <path d="M41.5 45.5 L47.5 46.5 M52.5 45 L58.5 44" stroke={FACE_INK} strokeWidth={1.2} strokeLinecap="round" />
      {/* 单片镜 */}
      <circle cx={55} cy={50} r={4.2} fill="#cfe8ff" fillOpacity={0.25} stroke={GOLD.light} strokeWidth={1} />
      <path d="M59 52 Q63 62 60 72" fill="none" stroke={GOLD.light} strokeWidth={0.6} strokeDasharray="1 1" />
      {/* 胡须与笑 */}
      <path d="M44 56.5 Q47 55 50 56.5 Q53 55 56 56.5 Q58 56 59 54.5" fill="none" stroke={FACE_INK} strokeWidth={1.1} strokeLinecap="round" />
      <path d="M46 60 Q51 62.5 55 59.5" fill="none" stroke={FACE_INK} strokeWidth={0.9} strokeLinecap="round" />
      {/* 宽檐高帽 */}
      <ellipse cx={50} cy={36} rx={25} ry={5} fill={hat} {...L} />
      <path d="M37 36 L39 14 Q50 10.5 61 14 L63 36 Z" fill={hat} {...L} />
      <rect x={37.6} y={29} width={24.8} height={4} fill="#a8487a" stroke={GOLD.base} strokeWidth={0.6} />
      <path d="M61 31 C70 22 76 14 72 6 C70 14 66 20 60 27" fill="#e9c46a" stroke={GOLD.dark} strokeWidth={0.6} />
      <path d="M62 29 C68 22 71 16 71 10" fill="none" stroke={GOLD.dark} strokeWidth={0.5} />
      {/* 金币 */}
      <g>
        <circle cx={20} cy={70} r={8} fill={GOLD.base} stroke={GOLD.light} strokeWidth={1} />
        <circle cx={20} cy={70} r={5.4} fill="none" stroke={GOLD.dark} strokeWidth={0.8} />
        <path d="M20 66 L22 70 L20 74 L18 70 Z" fill={GOLD.dark} />
        <circle cx={29} cy={60} r={4} fill={GOLD.base} stroke={GOLD.light} strokeWidth={0.8} />
        <Star x={14} y={60} r={2.6} />
      </g>
    </g>
  );
}

function Cartographer() {
  return (
    <g>
      <g stroke={'#bfe6f5'} strokeWidth={0.6} opacity={0.55} fill="none">
        <path d="M12 26 L24 18 L34 24 L30 34" />
        <path d="M68 16 L80 24 L88 18 M80 24 L84 36" />
      </g>
      <g fill="#e6f7ff" opacity={0.85}>
        {[[12, 26], [24, 18], [34, 24], [30, 34], [68, 16], [80, 24], [88, 18], [84, 36]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={1.1} />
        ))}
      </g>
      <g opacity={0.25} stroke={GOLD.light} strokeWidth={0.6} fill="none">
        <circle cx={50} cy={44} r={30} />
        <path d="M50 10 L53 44 L50 78 L47 44 Z M16 44 L50 41 L84 44 L50 47 Z" fill={GOLD.light} fillOpacity={0.25} />
      </g>
      <Shoulders fill="#244657" />
      <path d="M36 71 Q50 80 64 71 L62 78 Q50 86 38 78 Z" fill="#e9dcb8" stroke={GOLD.dark} strokeWidth={0.6} />
      <path d="M60 78 L68 92 L63 93 Z" fill="#e9dcb8" stroke={GOLD.dark} strokeWidth={0.6} />
      <Neck skin={SKIN.light} />
      <Head skin={SKIN.light} cy={48} />
      <path d="M36 46 C34 32 44 26 52 28 C60 26 68 34 64 46 C62 40 58 36 52 36 C46 37 40 38 36 46 Z" fill="#6b3a1f" stroke={GOLD.dark} strokeWidth={0.6} />
      <path d="M36 46 C35 50 36 54 38 56 L38 46 Z M64 46 C65 50 64 54 62 56 L62 46 Z" fill="#6b3a1f" />
      {/* 额上护目镜 */}
      <path d="M36.5 38.5 Q50 34 63.5 38.5" fill="none" stroke="#3a2516" strokeWidth={2} />
      <circle cx={44} cy={37} r={4.6} fill="#9fdcf2" stroke={GOLD.base} strokeWidth={1.2} />
      <circle cx={56} cy={37} r={4.6} fill="#9fdcf2" stroke={GOLD.base} strokeWidth={1.2} />
      <path d="M42 35.5 L44.5 34.5 M54 35.5 L56.5 34.5" stroke="#fff" strokeWidth={0.8} strokeLinecap="round" />
      <OpenEyes y={49} />
      <Brows y={44.6} tilt={-0.4} color="#4a2814" />
      <path d="M46.5 56 Q50 58.5 53.5 56" fill="none" stroke={FACE_INK} strokeWidth={1} strokeLinecap="round" />
      {/* 地图卷轴 */}
      <g transform="rotate(-8 50 90)">
        <path d="M22 82 L78 82 L78 100 L22 100 Z" fill="#f1e3bd" {...L} />
        <rect x={19} y={80} width={4} height={22} rx={2} fill="#9a6a38" stroke={GOLD.dark} strokeWidth={0.6} />
        <rect x={77} y={80} width={4} height={22} rx={2} fill="#9a6a38" stroke={GOLD.dark} strokeWidth={0.6} />
        <path d="M28 96 Q36 86 46 92 T66 88" fill="none" stroke="#a0412f" strokeWidth={0.9} strokeDasharray="2 1.5" />
        <path d="M64 85 L68 89 M68 85 L64 89" stroke="#a0412f" strokeWidth={1.1} />
        <path d="M30 86 Q34 84 38 87 Q36 90 31 89 Z" fill="#8fc7b5" opacity={0.8} />
      </g>
    </g>
  );
}

function Harbormaster() {
  const navy = '#1d2a5e';
  return (
    <g>
      <g opacity={0.22} fill={GOLD.light}>
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M50 46 L47.5 -10 L52.5 -10 Z" transform={`rotate(${i * 30} 50 46)`} />
        ))}
      </g>
      <Shoulders fill={navy} />
      <path d="M44 72 L50 100 L56 72 Z" fill="#e8e2d0" stroke={GOLD.dark} strokeWidth={0.6} />
      {[80, 87, 94].map((y) => (
        <g key={y}>
          <circle cx={40} cy={y} r={1.4} fill={GOLD.light} />
          <circle cx={60} cy={y} r={1.4} fill={GOLD.light} />
        </g>
      ))}
      {/* 肩章 */}
      {[22, 78].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={79} rx={9} ry={4} fill={GOLD.base} stroke={GOLD.light} strokeWidth={0.7} />
          {[-6, -3, 0, 3, 6].map((o) => (
            <line key={o} x1={x + o} y1={82} x2={x + o * 1.1} y2={87} stroke={GOLD.base} strokeWidth={1} />
          ))}
        </g>
      ))}
      <Neck skin={SKIN.deep} />
      <Head skin={SKIN.deep} cy={48} />
      {/* 胡须 */}
      <path d="M37 48 C37 60 43 66 50 66 C57 66 63 60 63 48 C61 54 58 57 55 57 Q50 55 45 57 C42 57 39 54 37 48 Z" fill="#d9d6cf" stroke={GOLD.dark} strokeWidth={0.5} />
      <path d="M45 58.5 Q50 60.5 55 58.5" fill="none" stroke="#5a3a24" strokeWidth={1} strokeLinecap="round" />
      <OpenEyes y={48.5} />
      <Brows y={44} tilt={0.5} color="#e8e4dc" />
      {/* 船长帽 */}
      <path d="M32 38 Q31 24 50 22 Q69 24 68 38 Z" fill="#efece2" {...L} />
      <rect x={33} y={34} width={34} height={5} fill={navy} stroke={GOLD.base} strokeWidth={0.7} />
      <path d="M34 39 Q50 46 66 39 Z" fill="#14182e" stroke={GOLD.base} strokeWidth={0.7} />
      <g transform="translate(50 29)">
        <circle r={4.4} fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.6} />
        <path d="M0 -2.6 L0 2.6 M-2.4 1 Q0 3.6 2.4 1 M-1.4 -1.6 L1.4 -1.6" stroke={GOLD.dark} strokeWidth={0.8} fill="none" strokeLinecap="round" />
      </g>
      {/* 胸前潮汐钥匙 */}
      <g transform="translate(66 90) rotate(-35)">
        <circle cx={0} cy={-6} r={3.2} fill="none" stroke={GOLD.light} strokeWidth={1.3} />
        <path d="M0 -2.8 L0 7 M0 4 L2.5 4 M0 6.5 L2 6.5" stroke={GOLD.light} strokeWidth={1.3} strokeLinecap="round" />
      </g>
    </g>
  );
}

function Oracle() {
  const robe = '#dcefe8';
  const teal = SUIT_COLORS.shrine.base;
  return (
    <g>
      <g fill="none" stroke={SUIT_COLORS.shrine.light} strokeWidth={1.1} opacity={0.5} strokeLinecap="round">
        <path d="M8 40 C16 30 30 34 26 42 C23 47 16 44 19 39" />
        <path d="M92 30 C84 20 70 24 74 32 C77 37 84 34 81 29" />
        <path d="M6 60 Q22 54 34 62" />
        <path d="M94 62 Q78 56 66 64" />
      </g>
      {/* 后垂纱 */}
      <path d="M33 34 C28 50 26 66 22 80 L36 76 C36 60 38 46 40 36 Z" fill={teal} opacity={0.55} />
      <path d="M67 34 C72 50 74 66 78 80 L64 76 C64 60 62 46 60 36 Z" fill={teal} opacity={0.55} />
      <Shoulders fill={robe} />
      <path d="M40 71 L36 102 L44 102 L47 74 Z M60 71 L64 102 L56 102 L53 74 Z" fill={teal} stroke={GOLD.base} strokeWidth={0.7} />
      <Neck skin={SKIN.light} />
      <Head skin={SKIN.light} cy={48} />
      {/* 闭目 */}
      <path d="M42 49 Q45 51 48 49 M52 49 Q55 51 58 49" fill="none" stroke={FACE_INK} strokeWidth={1.1} strokeLinecap="round" />
      <path d="M42.5 44.8 Q45 43.8 47.5 44.8 M52.5 44.8 Q55 43.8 57.5 44.8" fill="none" stroke="#6b4a33" strokeWidth={0.8} strokeLinecap="round" />
      <path d="M47.5 56 Q50 57.5 52.5 56" fill="none" stroke={FACE_INK} strokeWidth={0.9} strokeLinecap="round" />
      <circle cx={50} cy={41} r={1.2} fill={teal} />
      {/* 高冠 */}
      <path d="M36 38 L40 12 Q50 2 60 12 L64 38 Q50 33 36 38 Z" fill={teal} {...L} />
      <path d="M50 30 C44 30 43 22 49 21 C54 20 55 26 51 27 C48.5 27.5 48 25 50 24.5" fill="none" stroke={GOLD.light} strokeWidth={1.1} strokeLinecap="round" />
      <path d="M36 38 Q50 33 64 38" fill="none" stroke={GOLD.light} strokeWidth={1.4} />
      <circle cx={50} cy={7} r={2.2} fill={GOLD.light} />
      {/* 吊坠 */}
      <circle cx={50} cy={84} r={4.5} fill={GOLD.base} stroke={GOLD.light} strokeWidth={0.8} />
      <path d="M50 86.5 C47.5 86.5 47.5 82 50 82 C52 82 52 85 50.5 85" fill="none" stroke={GOLD.dark} strokeWidth={0.8} />
    </g>
  );
}

function Scholar() {
  const robe = '#222c6e';
  return (
    <g>
      <Star x={16} y={22} r={3} />
      <Star x={84} y={30} r={2.2} />
      <Star x={22} y={50} r={1.6} opacity={0.7} />
      <Star x={80} y={56} r={1.8} opacity={0.7} />
      <circle cx={74} cy={14} r={0.9} fill={GOLD.light} />
      <circle cx={30} cy={10} r={0.9} fill={GOLD.light} />
      <Shoulders fill={robe} />
      <path d="M40 72 Q50 80 60 72" fill="none" stroke={GOLD.base} strokeWidth={2} />
      <Neck skin={SKIN.tan} />
      <Head skin={SKIN.tan} cy={48} />
      {/* 白鬓与短须 */}
      <path d="M37 42 C35 48 36 54 38 56 L39 44 Z M63 42 C65 48 64 54 62 56 L61 44 Z" fill="#ecebe6" />
      <path d="M43 59 Q50 70 57 59 Q50 62 43 59 Z" fill="#ecebe6" stroke={GOLD.dark} strokeWidth={0.4} />
      <OpenEyes y={49} />
      <circle cx={44.8} cy={49} r={4} fill="#dfe9ff" fillOpacity={0.2} stroke={GOLD.light} strokeWidth={1} />
      <circle cx={55.2} cy={49} r={4} fill="#dfe9ff" fillOpacity={0.2} stroke={GOLD.light} strokeWidth={1} />
      <path d="M48.8 49 L51.2 49" stroke={GOLD.light} strokeWidth={0.8} />
      <path d="M41 43.5 Q44.5 42 48 43.5 M52 43.5 Q55.5 42 59 43.5" fill="none" stroke="#ecebe6" strokeWidth={1.3} strokeLinecap="round" />
      <path d="M47 57 L53 57" stroke={FACE_INK} strokeWidth={0.9} strokeLinecap="round" />
      {/* 尖帽 */}
      <path d="M34 39 Q42 22 52 6 Q56 14 66 39 Q50 34 34 39 Z" fill="#1a2158" {...L} />
      <path d="M34 39 Q50 34 66 39" fill="none" stroke={GOLD.light} strokeWidth={1.4} />
      <path d="M54 22 A5 5 0 1 1 48 28 A3.8 3.8 0 1 0 54 22 Z" fill={GOLD.light} />
      <Star x={44} y={20} r={2} />
      {/* 书 */}
      <path d="M26 86 Q38 82 50 88 Q62 82 74 86 L74 100 Q62 96 50 102 Q38 96 26 100 Z" fill="#f2ead2" {...L} />
      <path d="M50 88 L50 102" stroke={GOLD.dark} strokeWidth={0.8} />
      <path d="M30 90 Q38 88 46 91 M30 94 Q38 92 46 95 M54 91 Q62 88 70 90 M54 95 Q62 92 70 94" fill="none" stroke="#8a8fa8" strokeWidth={0.6} />
    </g>
  );
}

function Engineer() {
  const gearTeeth = Array.from({ length: 10 }, (_, i) => i * 36);
  return (
    <g>
      <g transform="translate(76 26)" opacity={0.35} fill={GOLD.base}>
        {gearTeeth.map((a) => (
          <rect key={a} x={-2.5} y={-19} width={5} height={6} transform={`rotate(${a})`} />
        ))}
        <circle r={15} />
        <circle r={6} fill="#53260e" />
      </g>
      {/* 扳手 */}
      <g transform="rotate(-38 24 56)">
        <rect x={21} y={30} width={5} height={46} rx={2} fill="#9aa3b5" stroke={GOLD.base} strokeWidth={0.7} />
        <path d="M17 22 Q23 34 30 22 L27 22 L25 27 L22 27 L20 22 Z" fill="#9aa3b5" stroke={GOLD.base} strokeWidth={0.7} />
      </g>
      <Shoulders fill="#5a3a22" />
      <path d="M38 73 L38 102 L62 102 L62 73 Q50 78 38 73 Z" fill="#7a5233" stroke={GOLD.dark} strokeWidth={0.7} />
      {/* 机械肩甲 */}
      <path d="M62 75 C72 72 84 78 88 90 L74 92 C72 84 68 80 62 79 Z" fill={GOLD.copper} {...L} />
      {[[70, 78], [78, 82], [84, 88]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.1} fill={GOLD.light} />
      ))}
      <Neck skin={SKIN.mid} />
      <Head skin={SKIN.mid} cy={48} />
      {/* 头巾 */}
      <path d="M36 42 C36 28 64 28 64 42 Q50 36 36 42 Z" fill="#d0662a" stroke={GOLD.base} strokeWidth={0.8} />
      <path d="M63 40 L71 36 L69 44 Z" fill="#d0662a" stroke={GOLD.base} strokeWidth={0.6} />
      {/* 焊接护目镜 */}
      <rect x={36} y={45} width={28} height={2.4} fill="#2b1a10" />
      <circle cx={44.5} cy={47} r={4.8} fill="#1c2a30" stroke={GOLD.base} strokeWidth={1.4} />
      <circle cx={55.5} cy={47} r={4.8} fill="#1c2a30" stroke={GOLD.base} strokeWidth={1.4} />
      <path d="M42 45 L44.5 43.8 M53 45 L55.5 43.8" stroke="#ffb35c" strokeWidth={1.1} strokeLinecap="round" />
      {/* 笑 */}
      <path d="M44.5 55.5 Q50 61 55.5 55.5 Q50 57 44.5 55.5 Z" fill="#fff" stroke={FACE_INK} strokeWidth={0.9} strokeLinejoin="round" />
      <path d="M40 59 Q42 61 44 60" fill="none" stroke="#5a2e14" strokeWidth={0.6} opacity={0.6} />
    </g>
  );
}

function Warden() {
  const steel = '#9aa4ba';
  const steelDark = '#5d6680';
  return (
    <g>
      {/* 长枪 */}
      <line x1={80} y1={14} x2={80} y2={102} stroke="#6b4226" strokeWidth={2.6} />
      <path d="M80 2 L84.5 14 L80 19 L75.5 14 Z" fill={steel} {...L} />
      <path d="M80 19 L86 23 L80 26 Z" fill={SUIT_COLORS.guard.base} />
      <Shoulders fill={SUIT_COLORS.guard.dark} />
      <path d="M38 73 L62 73 L60 102 L40 102 Z" fill={SUIT_COLORS.guard.base} stroke={GOLD.base} strokeWidth={0.8} />
      <path d="M50 80 L57 83 L56 91 Q50 96 44 91 L43 83 Z" fill={GOLD.base} stroke={GOLD.dark} strokeWidth={0.7} />
      <path d="M47.5 91 L47.5 85 L49 85 L49 87 L51 87 L51 85 L52.5 85 L52.5 91 Z" fill={SUIT_COLORS.guard.dark} />
      {/* 肩甲 */}
      <path d="M12 92 C12 80 22 72 34 74 L36 86 C28 84 20 88 12 92 Z" fill={steel} {...L} />
      <path d="M88 92 C88 80 78 72 66 74 L64 86 C72 84 80 88 88 92 Z" fill={steel} {...L} />
      <Neck skin={SKIN.tan} />
      <Head skin={SKIN.tan} cy={49} />
      <OpenEyes y={50} />
      <Brows y={46} tilt={-1.2} />
      <path d="M46 58 L54 58" stroke={FACE_INK} strokeWidth={1.1} strokeLinecap="round" />
      <path d="M57 52 L60 56" stroke="#7a3a24" strokeWidth={0.7} />
      {/* 头盔 */}
      <path d="M34 50 Q32 24 50 21 Q68 24 66 50 L62 50 L62 43 Q50 39 38 43 L38 50 Z" fill={steel} {...L} />
      <path d="M48.6 40 L51.4 40 L51 53 L49 53 Z" fill={steelDark} stroke={GOLD.base} strokeWidth={0.5} />
      <path d="M38 43 Q50 39 62 43" fill="none" stroke={GOLD.light} strokeWidth={1.2} />
      {/* 盔缨 */}
      <path d="M40 25 C40 12 54 6 66 10 C60 12 56 16 56 22 Q48 20 40 25 Z" fill={SUIT_COLORS.guard.base} stroke={GOLD.base} strokeWidth={0.8} />
      <path d="M46 20 C48 14 54 11 60 11" fill="none" stroke={SUIT_COLORS.guard.light} strokeWidth={0.7} />
    </g>
  );
}

const DRAW: Record<RoleId, (id: string) => ReactNode> = {
  mistwalker: (id) => <Mistwalker id={id} />,
  broker: () => <Broker />,
  cartographer: () => <Cartographer />,
  harbormaster: () => <Harbormaster />,
  oracle: () => <Oracle />,
  scholar: () => <Scholar />,
  engineer: () => <Engineer />,
  warden: () => <Warden />,
};

/** 雾封叠层：用于肖像或其他圆形区域。 */
export function FogOverlay({ id }: { id: string }) {
  return (
    <g>
      <rect x={0} y={0} width={100} height={100} fill="#6e7aa4" opacity={0.22} />
      <g filter={`url(#${id}-blur)`}>
        <ellipse cx={22} cy={30} rx={26} ry={6} fill={MIST.light} opacity={0.45} />
        <ellipse cx={82} cy={40} rx={22} ry={6} fill={MIST.light} opacity={0.4} />
        <ellipse cx={30} cy={74} rx={36} ry={8} fill={MIST.light} opacity={0.55} />
        <ellipse cx={72} cy={90} rx={38} ry={10} fill={MIST.base} opacity={0.65} />
      </g>
      <g fill="none" stroke="#f4f7ff" strokeWidth={1.8} strokeLinecap="round" opacity={0.8}>
        <path d="M8 36 C18 30 26 38 34 34" />
        <path d="M70 30 C78 26 86 32 94 28" />
        <path d="M24 70 C36 64 50 74 66 68 C72 66 76 68 80 71" />
        <path d="M18 84 C28 80 36 88 48 84" />
      </g>
    </g>
  );
}

export function RolePortrait({ role, size = 96, silenced = false, className, title }: RolePortraitProps) {
  const id = useSvgId(`rp-${role}`);
  const meta = ROLE_ART_META[role];
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={title ?? `${meta.name}${silenced ? '（雾封）' : ''}`}
    >
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="38%" r="65%">
          <stop offset="0" stopColor={meta.bgLight} />
          <stop offset="0.7" stopColor={meta.bg} />
          <stop offset="1" stopColor={INK.night} />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <circle cx={50} cy={50} r={45.5} />
        </clipPath>
        <filter id={`${id}-desat`}>
          <feColorMatrix type="saturate" values="0.15" />
        </filter>
        <filter id={`${id}-blur`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <circle cx={50} cy={50} r={49} fill={INK.night} />
      <g clipPath={`url(#${id}-clip)`}>
        <g filter={silenced ? `url(#${id}-desat)` : undefined}>
          <rect x={0} y={0} width={100} height={100} fill={`url(#${id}-bg)`} />
          {DRAW[role](id)}
        </g>
        {silenced && <FogOverlay id={id} />}
      </g>
      <circle cx={50} cy={50} r={46.5} fill="none" stroke={GOLD.base} strokeWidth={2} />
      <circle cx={50} cy={50} r={48.6} fill="none" stroke={GOLD.dark} strokeWidth={0.8} />
    </svg>
  );
}
