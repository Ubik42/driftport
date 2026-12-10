// 风祠 5 座：雨铃小龛、风语石台、鹤羽祠、云海修院、苍穹风殿。
import type { ReactNode } from 'react';
import { Isle, useArt } from '../scenery';
import { BRASS, Block, Cloud, CoolGlow, Cypress, Door, Eaves, GableEnd, Glow, HipRoof, INKL, LIT, Lantern, MOONRIM, STONE, Sparkle, Steps, WOOD, Win, WindLines, ln, thin } from './kit';

const PATINA = '#5fc9b0';

function Bell({ x, y, s = 1, fill = PATINA }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g>
      <path d={`M${x - 1.3 * s} ${y + 2.6 * s} Q${x - 1.4 * s} ${y} ${x} ${y} Q${x + 1.4 * s} ${y} ${x + 1.3 * s} ${y + 2.6 * s} L${x + 1.8 * s} ${y + 3.1 * s} H${x - 1.8 * s} Z`} fill={fill} {...thin} />
      <path d={`M${x + 0.3 * s} ${y + 0.3 * s} Q${x + 1.2 * s} ${y + 0.6 * s} ${x + 1.2 * s} ${y + 2.8 * s} L${x + 0.5 * s} ${y + 2.8 * s} Z`} fill="#0d4a40" opacity={0.4} />
      <circle cx={x} cy={y + 3.6 * s} r={0.5 * s} fill={BRASS.base} />
    </g>
  );
}

/** 雨铃小龛：小石龛 + 两架挂铃木架 + 头顶飘雨的小云。 */
export function Rainbell({ seed }: { seed: number }) {
  const { tone } = useArt();
  const rain: ReactNode[] = [];
  for (let i = 0; i < 14; i++) {
    const x = 30 + ((i * 37) % 42);
    const y = 21 + ((i * 13) % 8);
    rain.push(<line key={i} x1={x} y1={y} x2={x + 1.4} y2={y + 4.5} stroke="#bfeaff" strokeWidth={0.45} strokeLinecap="round" opacity={0.7} />);
  }
  const frame = (x0: number, x1: number, bells: number[], key: string) => (
    <g key={key}>
      <line x1={x0} y1={62} x2={x0} y2={40} stroke={WOOD.dark} strokeWidth={0.9} />
      <line x1={x1} y1={61.5} x2={x1} y2={40} stroke={WOOD.dark} strokeWidth={0.9} />
      <path d={`M${x0 - 2} 40.4 Q${(x0 + x1) / 2} 38.6 ${x1 + 2} 40.4 L${x1 + 1.6} 41.6 H${x0 - 1.6} Z`} fill={tone.roof} {...thin} />
      {bells.map((len, i) => {
        const bx = x0 + ((i + 1) * (x1 - x0)) / (bells.length + 1);
        return (
          <g key={i}>
            <line x1={bx} y1={41.6} x2={bx} y2={41.6 + len} stroke={INKL} strokeWidth={0.3} />
            <Bell x={bx} y={41.6 + len} s={1.3} />
            <path d={`M${bx - 2.6} ${44 + len} q-0.8 1 0 2 M${bx + 2.6} ${44 + len} q0.8 1 0 2`} fill="none" stroke={tone.roofHi} strokeWidth={0.35} opacity={0.7} />
          </g>
        );
      })}
    </g>
  );
  return (
    <g>
      <Isle cx={50} top={62} w={36} depth={12} seed={seed} />
      {/* 雨云 */}
      <Cloud x={50} y={20} s={2} fill="#6f7ba3" />
      <Cloud x={46} y={18} s={1.6} fill="#a6b2d6" />
      <path d="M31 17.6 Q37 12 44 14.4" fill="none" stroke={MOONRIM} strokeWidth={0.5} opacity={0.7} />
      {rain}
      {frame(16, 32, [3, 6, 4], 'l')}
      {frame(70, 86, [5, 3, 7], 'r')}
      {/* 石龛 */}
      <Steps cx={50} y={62} w={28} n={2} step={1.3} inset={2} />
      <Block x={39} y={41} w={22} h={18.4} d={4} fill={STONE.light} side={STONE.side} />
      <path d="M43.6 59.4 V48.6 A6.4 6.4 0 0 1 56.4 48.6 V59.4 Z" fill="#2a2140" {...thin} />
      <Glow x={50} y={53} r={10} />
      <path d="M47 59.4 Q46.8 53.6 50 52.2 Q53.2 53.6 53 59.4 Z" fill={tone.roofHi} {...thin} />
      <circle cx={50} cy={50.6} r={1.6} fill={tone.roofHi} {...thin} />
      <circle cx={45.4} cy={58.6} r={0.9} fill={LIT} />
      <circle cx={54.6} cy={58.6} r={0.9} fill={LIT} />
      <Eaves cx={52} y={41} w={32} h={10} flare={4} />
      <Bell x={52} y={31.4} s={1.1} fill={BRASS.base} />
      {/* 雨洼 */}
      <ellipse cx={30} cy={63.4} rx={5} ry={1.1} fill="#8fd2e8" opacity={0.6} />
      <ellipse cx={30} cy={63.4} rx={2.6} ry={0.6} fill="none" stroke="#e6f8ff" strokeWidth={0.3} />
    </g>
  );
}

function Menhir({ x, y, w, h, rune, shade = 0 }: { x: number; y: number; w: number; h: number; rune: string; shade?: number }) {
  return (
    <g>
      <path d={`M${x - w / 2} ${y} L${x - w / 2 + 0.3} ${y - h + 1.8} Q${x - 0.2} ${y - h - 0.6} ${x + w / 2 - 0.2} ${y - h + 2.2} L${x + w / 2} ${y} Z`} fill={shade ? STONE.dark : STONE.base} {...ln} />
      <path d={`M${x + w * 0.1} ${y - h + 0.2} Q${x + w / 2} ${y - h + 1} ${x + w / 2 - 0.2} ${y - h + 2.2} L${x + w / 2} ${y} L${x + w * 0.15} ${y} Z`} fill="#3d3656" opacity={0.4} />
      <path d={`M${x - w / 2 + 0.6} ${y - 0.6} L${x - w / 2 + 0.8} ${y - h + 2}`} stroke={MOONRIM} strokeWidth={0.4} opacity={0.6} />
      <CoolGlow x={x - w * 0.05} y={y - h * 0.55} r={w * 0.9} o={0.8} />
      <path d={rune} fill="none" stroke="#c6fff0" strokeWidth={0.5} strokeLinecap="round" transform={`translate(${x - w * 0.05} ${y - h * 0.55})`} />
    </g>
  );
}

/** 风语石台：圆形石台 + 环立的刻符立石 + 中央带风孔的巨碑，风带穿孔而过。 */
export function WhisperDais({ seed }: { seed: number }) {
  const { tone } = useArt();
  const DAIS = '#bfd6d0';
  return (
    <g>
      <Isle cx={50} top={63} w={34} depth={13} seed={seed} />
      {/* 风带（后段） */}
      <path d="M-2 22 Q18 16 34 26 Q44 32 50 31" fill="none" stroke={tone.roofHi} strokeWidth={2.2} opacity={0.55} strokeLinecap="round" />
      <path d="M-2 30 Q16 26 30 31" fill="none" stroke="#e8fff8" strokeWidth={0.7} opacity={0.5} strokeLinecap="round" />
      {/* 后排立石 */}
      <Menhir x={36} y={55} w={4.4} h={13} rune="M0 -1.6 V1.6 M-1 0 H1" shade={1} />
      <Menhir x={64} y={55} w={4.4} h={14} rune="M-1 -1.4 L1 1.4 M1 -1.4 L-1 1.4" shade={1} />
      {/* 石台 */}
      <path d="M23 57 V61 A27 5.8 0 0 0 77 61 V57 Z" fill={STONE.base} {...ln} />
      <path d="M58 63.2 A27 5.8 0 0 0 77 61 V57 L58 58.4 Z" fill="#3d3656" opacity={0.35} />
      <ellipse cx={50} cy={57} rx={27} ry={5.8} fill={DAIS} {...ln} />
      <ellipse cx={50} cy={57} rx={24} ry={4.6} fill="none" stroke={tone.roof} strokeWidth={0.9} strokeDasharray="2 1.4" />
      <CoolGlow x={50} y={57} r={14} o={0.5} />
      {/* 中央风碑 */}
      <path d="M44 58 L45.2 22 Q50 17 54.8 22 L56 58 Z" fill={STONE.base} {...ln} />
      <path d="M51 18.6 Q54 19.4 54.8 22 L56 58 L52 58 Z" fill="#3d3656" opacity={0.4} />
      <path d="M44.6 57 L45.8 22.6 Q47.4 20 49.6 19.2" fill="none" stroke={MOONRIM} strokeWidth={0.5} opacity={0.75} />
      <CoolGlow x={50} y={31} r={10} />
      <ellipse cx={50} cy={31} rx={3.2} ry={4} fill="#0f3a38" {...thin} />
      <ellipse cx={50} cy={31} rx={2} ry={2.8} fill={tone.roofHi} />
      <ellipse cx={49.4} cy={30.2} rx={0.8} ry={1.2} fill="#fff" />
      <path d="M47.4 41 H52.6 M50 39 V52 M47.8 45 L52.2 45 M48.4 48.6 L51.6 48.6" stroke="#c6fff0" strokeWidth={0.6} opacity={0.9} />
      <CoolGlow x={50} y={45} r={5} o={0.6} />
      {/* 前排立石 */}
      <Menhir x={26} y={61} w={6} h={17} rune="M0 -2 L1.2 0 L0 2 L-1.2 0 Z" />
      <Menhir x={74} y={61} w={6} h={16} rune="M-1.2 -1.6 Q1.6 0 -1.2 1.6" />
      <Menhir x={40} y={63.6} w={4} h={8} rune="M0 -1 V1" />
      <Menhir x={60} y={63.6} w={4} h={8.6} rune="M-1 0 H1" />
      {/* 风带（前段，穿孔而出） */}
      <path d="M50 31 Q62 31 72 24 Q84 16 102 20" fill="none" stroke={tone.roofHi} strokeWidth={2.2} opacity={0.8} strokeLinecap="round" />
      <path d="M50 31.8 Q62 35 74 31 Q86 27 102 30" fill="none" stroke="#e8fff8" strokeWidth={0.8} opacity={0.7} strokeLinecap="round" />
      <WindLines lines={['M4 44 q8 -3 16 -1', 'M80 44 q8 -2 16 0', 'M6 12 q6 -2 12 0']} o={0.4} />
      {[
        [64, 26, 20],
        [82, 22, -30],
        [88, 32, 50],
        [18, 28, 10],
      ].map(([x, y, r], i) => (
        <path key={i} d={`M${x} ${y} q1.4 -1.4 2.8 0 q-1.4 1.4 -2.8 0 Z`} fill={i % 2 ? tone.roofHi : '#e9d27a'} transform={`rotate(${r} ${x} ${y})`} />
      ))}
    </g>
  );
}

/** 仙鹤剪影（头向左上飞）。 */
function Crane({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M0.5 -0.6 Q2 -8 -1 -12.5 L0.8 -12.3 Q5 -7.5 3 -0.4 Z" fill="#b9c4dc" {...thin} />
      <path d="M-1 -12.5 L-2.6 -13 L-1.2 -11.6 Z" fill="#1d1428" />
      <path d="M-1.5 -0.4 Q-3 -9 -7 -13.6 L-5 -13.8 Q0.5 -9 1.6 -0.6 Z" fill="#f6f8ff" {...thin} />
      <path d="M-7 -13.6 L-9 -14.6 L-5 -13.8 Z M-6.2 -12.8 L-8.4 -12.6 L-5.6 -12 Z" fill="#1d1428" />
      <path d="M-5 0 Q-1 -1.6 4.4 -0.6 Q2 1.2 -4 0.8 Z" fill="#f6f8ff" {...thin} />
      <path d="M-4.8 0 Q-7.5 -0.6 -9.6 -1.6" fill="none" stroke="#f6f8ff" strokeWidth={0.9} strokeLinecap="round" />
      <circle cx={-10} cy={-1.8} r={0.75} fill="#f6f8ff" />
      <circle cx={-10} cy={-2.3} r={0.4} fill="#e2453b" />
      <path d="M-10.6 -1.7 L-12.6 -1.2" stroke={BRASS.base} strokeWidth={0.35} />
      <path d="M4.2 -0.6 L6 -1.4 L5.6 0 Z" fill="#1d1428" />
      <path d="M3.6 0.2 L9.6 1.6 M3.6 0.4 L9.2 2.2" stroke="#1d1428" strokeWidth={0.3} />
    </g>
  );
}

/** 鹤羽祠：重檐祠堂 + 羽形长幡 + 飞过的白鹤。 */
export function CraneShrine({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  return (
    <g>
      <Isle cx={50} top={62} w={31} depth={14} seed={seed} />
      <Crane x={78} y={22} s={1.25} />
      <Crane x={90} y={34} s={0.7} />
      <Crane x={64} y={12} s={0.6} />
      {/* 羽幡 */}
      {[22, 80].map((x, i) => (
        <g key={x}>
          <line x1={x} y1={62} x2={x} y2={28 + i * 4} stroke={WOOD.dark} strokeWidth={0.7} />
          <path d={`M${x} ${30 + i * 4} Q${x + 6} ${33 + i * 4} ${x + 5} ${48 + i * 4} Q${x + 2.6} ${45 + i * 4} ${x} ${47 + i * 4} Z`} fill={i ? '#f4f6ff' : tone.roof} {...thin} />
          <path d={`M${x + 0.4} ${31 + i * 4} Q${x + 3.6} ${36 + i * 4} ${x + 4.4} ${46 + i * 4}`} fill="none" stroke={i ? tone.roof : '#f4f6ff'} strokeWidth={0.4} />
          <circle cx={x} cy={27.4 + i * 4} r={0.6} fill={BRASS.light} />
        </g>
      ))}
      <Steps cx={51} y={62} w={34} n={2} step={1.2} inset={2} />
      {/* 下层 */}
      <Block x={36} y={46} w={30} h={13.6} d={4} />
      {[36.6, 43.2, 57.8, 64.2].map((x) => (
        <rect key={x} x={x} y={46} width={1.6} height={13.6} fill={tone.roofSide} {...thin} />
      ))}
      <rect x={45} y={49} width={12} height={10.6} fill={LIT} {...thin} />
      <Glow x={51} y={54} r={10} o={0.6} />
      <path d="M48 49 V59.6 M51 49 V59.6 M54 49 V59.6 M45 52.5 H57 M45 56 H57" stroke={WOOD.base} strokeWidth={0.45} />
      <Win x={38.8} y={50} w={3} h={4.4} arch={false} mullion />
      <Win x={60.4} y={50} w={3} h={4.4} arch={false} mullion />
      <Eaves cx={52} y={46} w={46} h={7} flare={4.4} />
      <Lantern x={30} y={46.4} cord={1.2} s={0.8} />
      <Lantern x={74} y={46.4} cord={1.2} s={0.8} />
      {/* 上层 */}
      <Block x={42} y={34} w={18} h={6.4} d={3} />
      <Win x={45} y={35.4} w={2.2} h={3.4} arch={false} />
      <Win x={50} y={35.4} w={2.2} h={3.4} arch={false} />
      <Win x={55} y={35.4} w={2.2} h={3.4} arch={false} />
      <Eaves cx={52} y={34} w={32} h={9} flare={4} />
      {/* 鹤首脊饰 */}
      <path d="M52 25 Q51 21 53 19.6 Q54.6 19.4 54.4 20.6 L53.4 20.8 Q52.8 22 53.6 25 Z" fill={u('gold')} {...thin} />
      <circle cx={53.6} cy={19.9} r={0.35} fill="#e2453b" />
    </g>
  );
}

/** 云海修院：钟楼 + 长拱廊 + 圆窗礼拜堂，云带缠绕基座。 */
export function Cloister({ seed }: { seed: number }) {
  const { tone } = useArt();
  return (
    <g>
      <Isle cx={50} top={62} w={36} depth={14} seed={seed} />
      {/* 礼拜堂（后） */}
      <Block x={56} y={35} w={16} h={14} d={4} />
      <GableEnd x={56} y={35} w={16} h={9} />
      <Glow x={64} y={39} r={5} o={0.6} />
      <circle cx={64} cy={39} r={2.4} fill={LIT} {...thin} />
      <path d="M64 36.6 V41.4 M61.6 39 H66.4 M62.3 37.3 L65.7 40.7 M65.7 37.3 L62.3 40.7" stroke={WOOD.base} strokeWidth={0.3} />
      {/* 钟楼 */}
      <Block x={18} y={26} w={11} h={36} d={3} />
      <path d="M20.4 35 V30.6 A3.1 3.1 0 0 1 26.6 30.6 V35 Z" fill="#241c3a" {...thin} />
      <path d="M21.8 34 Q21.8 30.8 23.5 30.6 Q25.2 30.8 25.2 34 L25.8 34.6 H21.2 Z" fill={BRASS.base} {...thin} />
      <Win x={22.2} y={40} w={2.6} h={4} />
      <Win x={22.2} y={49} w={2.6} h={4} />
      <Eaves cx={24.5} y={26} w={18} h={9} flare={2.6} />
      <line x1={24.5} y1={16.4} x2={24.5} y2={12} stroke={BRASS.base} strokeWidth={0.5} />
      <path d="M22.5 13.6 H26.5 M24.5 11.6 V15.6" stroke={BRASS.light} strokeWidth={0.5} />
      {/* 拱廊 */}
      <Block x={29} y={49} w={44} h={13} d={4} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 30.6 + i * 7.1;
        return (
          <g key={i}>
            <path d={`M${x} 62 V55 A2.6 2.6 0 0 1 ${x + 5.2} 55 V62 Z`} fill="#2e2244" {...thin} />
            <Glow x={x + 2.6} y={58} r={3} o={0.5} />
            <path d={`M${x + 0.8} 62 V57 H${x + 4.4} V62`} fill="none" stroke={LIT} strokeWidth={0.3} opacity={0.6} />
          </g>
        );
      })}
      <HipRoof x={29} y={49} w={44} h={5} d={4} />
      <Door x={36.6} y={62} w={3.4} h={5} lit />
      <Cypress x={79} y={62} h={11} w={3.6} />
      <Cypress x={83.4} y={62} h={8} w={3} />
      {/* 缠绕云带 */}
      <path d="M2 50 Q14 45 26 48 Q32 50 30 53 Q22 52 12 55 Q6 56 2 54 Z" fill="#eef2fc" opacity={0.7} />
      <Cloud x={20} y={67} s={1.5} o={0.95} />
      <Cloud x={84} y={66} s={1.2} o={0.9} />
      <path d="M68 30 Q80 26 96 29 Q86 31 74 32 Z" fill="#eef2fc" opacity={0.45} />
      <WindLines lines={['M40 20 q8 -2 14 0', 'M80 14 q6 -1.5 12 0']} o={0.3} color={tone.roofHi} />
    </g>
  );
}

/** 苍穹风殿：三重檐高殿，顶上八叶风轮，飘带从檐角迎风展开。 */
export function ZenithHall({ seed }: { seed: number }) {
  const { tone } = useArt();
  const blades: ReactNode[] = [];
  for (let i = 0; i < 8; i++) {
    blades.push(<path key={i} d="M0 -1 Q2.4 -4 1.2 -7.2 Q-0.6 -5 -0.6 -1 Z" fill={i % 2 ? '#f2fbf7' : tone.roof} {...thin} transform={`rotate(${i * 45 + 10})`} />);
  }
  return (
    <g>
      <Isle cx={50} top={63} w={35} depth={14} seed={seed} />
      {/* 飘带 */}
      <path d="M77 44 Q84 42 88 46 Q92 50 99 47" fill="none" stroke={tone.roofHi} strokeWidth={1.1} strokeLinecap="round" />
      <path d="M70 32 Q78 29 83 33 Q88 37 96 33" fill="none" stroke="#f2fbf7" strokeWidth={0.9} strokeLinecap="round" />
      <path d="M65 22 Q71 19 76 22 Q81 25 88 21" fill="none" stroke={tone.roofHi} strokeWidth={0.8} strokeLinecap="round" />
      <Steps cx={50} y={63} w={54} n={3} step={1.2} inset={2.4} />
      {/* 主殿 */}
      <Block x={32} y={46} w={36} h={13.4} d={4} />
      {[33, 40, 47, 54, 61, 66].map((x) => (
        <rect key={x} x={x} y={46} width={1.4} height={13.4} fill={tone.roofSide} {...thin} />
      ))}
      {[35.2, 56.2].map((x) => (
        <Win key={x} x={x} y={49} w={4} h={7} arch={false} mullion />
      ))}
      <rect x={44} y={49} width={9} height={10.4} fill={LIT} {...thin} />
      <Glow x={48.5} y={54} r={10} o={0.6} />
      <path d="M48.5 49 V59.4" stroke={WOOD.base} strokeWidth={0.5} />
      <Eaves cx={51.5} y={46} w={56} h={7} flare={5} />
      <Lantern x={24.6} y={45} s={0.8} cord={1} />
      {/* 二层 */}
      <Block x={38} y={33.4} w={26} h={7.6} d={3} />
      {[41, 46, 51, 56].map((x) => (
        <Win key={x} x={x} y={35} w={2.4} h={4} arch={false} />
      ))}
      <Eaves cx={52} y={33.4} w={42} h={7} flare={4.4} />
      {/* 三层 */}
      <Block x={43} y={22} w={16} h={6.6} d={2.5} />
      <Win x={47} y={23.4} w={2.2} h={3.4} />
      <Win x={52.2} y={23.4} w={2.2} h={3.4} />
      <Eaves cx={51.6} y={22} w={30} h={7} flare={3.6} ridge={false} />
      {/* 风轮 */}
      <line x1={51.6} y1={15} x2={51.6} y2={6} stroke={BRASS.dark} strokeWidth={0.8} />
      <CoolGlow x={51.6} y={6} r={9} o={0.7} />
      <g transform="translate(51.6 6)">
        {blades}
        <circle r={1.4} fill={BRASS.base} {...thin} />
      </g>
      <Sparkle x={20} y={14} r={1.4} o={0.7} />
    </g>
  );
}

