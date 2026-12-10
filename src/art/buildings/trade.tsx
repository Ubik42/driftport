// 商埠 5 座：码头、浮标集市、交易所、天桥银庄、金锚商会。
import type { ReactNode } from 'react';
import { Isle, useArt } from '../scenery';
import { BRASS, Block, Coin, Crate, Door, Dome, GableEnd, Glow, HipRoof, INKL, LIT, LampPost, Lantern, MOONRIM, Pennant, Rope, Spire, Steps, WOOD, Win, WindLines, ln, thin, Anchor } from './kit';

const CREAM = '#fbf0d2';

/** 二次曲线上取点，用于灯串。 */
function qpt(x1: number, y1: number, cx: number, cy: number, x2: number, y2: number, t: number): [number, number] {
  const a = (1 - t) * (1 - t);
  const b = 2 * (1 - t) * t;
  const c = t * t;
  return [a * x1 + b * cx + c * x2, a * y1 + b * cy + c * y2];
}

function LanternString({ x1, y1, x2, y2, sag, n, colors }: { x1: number; y1: number; x2: number; y2: number; sag: number; n: number; colors: string[] }) {
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2 + sag * 2;
  const items: ReactNode[] = [];
  for (let i = 1; i < n; i++) {
    const [x, y] = qpt(x1, y1, cx, cy, x2, y2, i / n);
    items.push(
      <g key={i}>
        <ellipse cx={x} cy={y + 1.1} rx={0.85} ry={1.1} fill={colors[i % colors.length]} {...thin} />
      </g>,
    );
  }
  return (
    <g>
      <path d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`} fill="none" stroke={INKL} strokeWidth={0.3} />
      {items}
    </g>
  );
}

/** 云帆码头：小岛上的货棚 + 伸向虚空的木栈桥 + 系泊的金色帆艇。 */
export function Wharf({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  return (
    <g>
      <WindLines lines={['M4 20 q8 -2 16 0', 'M8 26 q6 -1.5 12 0', 'M80 52 q6 -1.5 12 0']} o={0.35} />
      <Isle cx={28} top={58} w={21} depth={14} seed={seed} />
      {/* 栈桥 */}
      {[54, 66, 78, 90].map((x) => (
        <g key={x}>
          <path d={`M${x} 59.6 L${x - 0.6} 69 L${x + 1.2} 69 L${x + 1.4} 59.6 Z`} fill={WOOD.dark} {...thin} />
          <path d={`M${x - 0.4} 66.5 q-0.6 1.6 0.4 3`} fill="none" stroke="#2d5a4c" strokeWidth={0.5} />
        </g>
      ))}
      <path d="M55 64 L67 60 M67 64 L79 60 M79 64 L91 60" stroke={WOOD.dark} strokeWidth={0.5} />
      <path d="M42 57 l3 -1.5 H98 l-3 1.5 Z" fill={WOOD.light} {...thin} />
      <rect x={42} y={57} width={53} height={2.6} fill={WOOD.base} {...ln} />
      {[48, 54, 60, 66, 72, 78, 84, 90].map((x) => (
        <line key={x} x1={x} y1={57.2} x2={x + 1.5} y2={56} stroke={WOOD.dark} strokeWidth={0.25} />
      ))}
      {/* 系缆桩与灯 */}
      <rect x={86.4} y={53.6} width={2.2} height={3.4} rx={0.6} fill={WOOD.dark} {...thin} />
      <LampPost x={94} y={57} h={10} />
      {/* 货棚 */}
      <Block x={14} y={45} w={16} h={13} d={4} />
      <GableEnd x={14} y={45} w={16} h={8} />
      <rect x={18.5} y={50} width={7} height={8} fill={WOOD.base} {...ln} />
      <path d="M18.5 50 L25.5 58 M25.5 50 L18.5 58" stroke={WOOD.dark} strokeWidth={0.4} />
      <circle cx={22} cy={40.6} r={1.5} fill={LIT} {...thin} />
      <Glow x={22} y={40.6} r={3} o={0.6} />
      <Win x={31.2} y={48} w={1.6} h={2.6} arch={false} glow={false} />
      <Crate x={34} y={58} s={3.2} />
      <Crate x={37.6} y={58} s={2.6} />
      <Crate x={35} y={54.8} s={2.4} />
      <Crate x={62} y={57} s={2.6} />
      {/* 系泊缆 */}
      <Rope x1={89} y1={30.5} x2={87.5} y2={53.8} sag={2} w={0.45} />
      <Rope x1={70} y1={44} x2={74} y2={57} sag={1} w={0.35} />
      {/* 帆艇 */}
      <g>
        <path d="M51.5 25.4 L44.5 18.5 L47.6 18.2 L54.8 24.4 Z" fill={tone.roofSide} {...thin} />
        <path d="M51.5 34.6 L44.5 41.2 L47.6 41.5 L54.8 35.6 Z" fill={tone.roofSide} {...thin} />
        <ellipse cx={46.2} cy={30} rx={0.9} ry={3.2} fill={BRASS.light} {...thin} />
        <path d="M48 30 Q49 21 66 20.6 Q84 20.6 91 29.6 Q84 39 66 39 Q49 39 48 30 Z" fill={u('roof')} {...ln} />
        <path d="M66 39 Q84 39 91 29.6 Q84 33 66 34.5 Q55 34.5 49 31.5 Q50 39 66 39 Z" fill={tone.roofSide} opacity={0.5} />
        <path d="M52 27 Q60 22.4 72 22.6" fill="none" stroke={MOONRIM} strokeWidth={0.6} opacity={0.75} strokeLinecap="round" />
        {[58, 67, 76, 84].map((x, i) => (
          <path key={x} d={`M${x} ${21 + i * 0.2} Q${x + 2.4} 30 ${x} ${39 - i * 0.4}`} fill="none" stroke={tone.roofSide} strokeWidth={0.4} opacity={0.7} />
        ))}
        <path d="M48.6 30 H90" stroke={BRASS.dark} strokeWidth={0.4} opacity={0.6} />
        {/* 云帆 */}
        <line x1={68} y1={21} x2={68} y2={7} stroke={WOOD.dark} strokeWidth={0.7} />
        <path d="M68.6 8 Q76 11 79 19.6 L68.6 20.4 Z" fill={CREAM} {...thin} />
        <path d="M68.6 8 Q76 11 79 19.6 L75 19.8 Q73 13 68.6 8 Z" fill="#d8c08c" opacity={0.6} />
        <path d="M67.4 9 Q62 13 60.6 20.6 L67.4 20.8 Z" fill={CREAM} {...thin} />
        <path d="M70 14 L77.4 15.6" stroke={tone.roof} strokeWidth={0.8} />
        <Pennant x={68} y={6} len={6} wid={1.8} pole={0} />
        {/* 吊舱 */}
        <path d="M60 39 L62 42.2 M76 39 L74 42.2" stroke={INKL} strokeWidth={0.35} />
        <path d="M59.5 42 H77.5 L75.5 46 H61.5 Z" fill={WOOD.base} {...ln} />
        {[63, 66.5, 70, 73.5].map((x) => (
          <rect key={x} x={x} y={43} width={1.6} height={1.5} fill={LIT} />
        ))}
        <Glow x={68.5} y={44} r={7} o={0.35} />
      </g>
    </g>
  );
}

/** 浮标集市：中央条纹大帐篷 + 两只漂浮浮标摊位 + 灯串。 */
export function BuoyMarket({ seed }: { seed: number }) {
  const { tone } = useArt();
  const peak: [number, number] = [50, 27];
  const segs = 6;
  const tri: ReactNode[] = [];
  for (let i = 0; i < segs; i++) {
    const x0 = 35 + (i * 30) / segs;
    const x1 = 35 + ((i + 1) * 30) / segs;
    tri.push(<path key={i} d={`M${peak[0]} ${peak[1]} L${x0} 46 L${x1} 46 Z`} fill={i % 2 ? CREAM : tone.roof} {...thin} />);
  }
  const scallops: ReactNode[] = [];
  for (let i = 0; i < 10; i++) {
    const x = 35 + i * 3;
    scallops.push(<path key={i} d={`M${x} 46 a1.5 1.6 0 0 0 3 0 Z`} fill={i % 2 ? tone.roof : CREAM} {...thin} />);
  }
  const buoy = (cx: number, y: number, s: number, key: string) => (
    <g key={key}>
      <path d={`M${cx - 8 * s} ${y} Q${cx - 7.5 * s} ${y + 7 * s} ${cx} ${y + 8 * s} Q${cx + 7.5 * s} ${y + 7 * s} ${cx + 8 * s} ${y} Z`} fill={tone.roof} {...ln} />
      <path d={`M${cx - 7.6 * s} ${y + 2.6 * s} Q${cx} ${y + 4.6 * s} ${cx + 7.6 * s} ${y + 2.6 * s} L${cx + 6.6 * s} ${y + 5 * s} Q${cx} ${y + 7 * s} ${cx - 6.6 * s} ${y + 5 * s} Z`} fill={CREAM} {...thin} />
      <path d={`M${cx + 1 * s} ${y + 7.8 * s} Q${cx + 7.5 * s} ${y + 7 * s} ${cx + 8 * s} ${y} L${cx + 3 * s} ${y} Q${cx + 5 * s} ${y + 5 * s} ${cx + 1 * s} ${y + 7.8 * s} Z`} fill={tone.roofSide} opacity={0.45} />
      <ellipse cx={cx} cy={y} rx={8 * s} ry={1.9 * s} fill={WOOD.light} {...ln} />
      <path d={`M${cx} ${y + 8 * s} v${3 * s}`} stroke={INKL} strokeWidth={0.4} />
      <circle cx={cx} cy={y + 11.4 * s} r={0.9 * s} fill={BRASS.base} {...thin} />
    </g>
  );
  return (
    <g>
      <Isle cx={50} top={62} w={17} depth={11} seed={seed} />
      {/* 浮标 */}
      {buoy(18, 56, 1, 'bl')}
      {buoy(83, 50, 0.85, 'br')}
      <Rope x1={26} y1={57} x2={35} y2={61} sag={1.6} w={0.4} />
      <Rope x1={66} y1={61} x2={76} y2={51} sag={2} w={0.4} />
      {/* 左摊位 */}
      <line x1={12} y1={55.8} x2={12} y2={46} stroke={WOOD.dark} strokeWidth={0.7} />
      <line x1={24} y1={55.8} x2={24} y2={46} stroke={WOOD.dark} strokeWidth={0.7} />
      <rect x={13} y={51.5} width={10} height={3.4} fill={WOOD.base} {...thin} />
      {[14.5, 17, 19.5, 22].map((x, i) => (
        <circle key={x} cx={x} cy={51} r={0.95} fill={['#e2553f', '#f3c94a', '#7ac25a', '#e98a3a'][i]} {...thin} />
      ))}
      <Glow x={18} y={50} r={6} o={0.5} />
      <path d="M10.5 46.4 L25.5 46.4 L24 43 L12 43 Z" fill={tone.roof} {...thin} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${10.5 + i * 3} 46.4 a1.5 1.4 0 0 0 3 0 Z`} fill={i % 2 ? tone.roof : CREAM} {...thin} />
      ))}
      <path d="M13.4 43 L15.4 46.4 M17.4 43 L18.4 46.4 M21.6 43 L21.4 46.4" stroke={CREAM} strokeWidth={0.9} />
      {/* 右伞摊 */}
      <line x1={83} y1={49.8} x2={83} y2={38} stroke={WOOD.dark} strokeWidth={0.6} />
      <path d="M75.5 42 Q83 33 90.5 42 Z" fill={CREAM} {...thin} />
      <path d="M75.5 42 Q78 36.5 83 35.6 L80.5 42 Z M83 35.6 Q88 36.5 90.5 42 L85.5 42 Z" fill={tone.roof} {...thin} />
      <rect x={79} y={46} width={8} height={3} fill={WOOD.base} {...thin} />
      <Coin x={81} y={45} r={1} />
      <Coin x={84.6} y={45} r={1} />
      <Glow x={83} y={46} r={5} o={0.45} />
      {/* 中央大帐篷 */}
      <rect x={36.5} y={46} width={27} height={16} fill={CREAM} {...ln} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={36.5 + i * 4.5 + 2.25} y={46} width={2.25} height={16} fill={tone.roof} opacity={0.85} />
      ))}
      <rect x={56} y={46} width={7.5} height={16} fill={tone.roofSide} opacity={0.35} />
      <Glow x={50} y={56} r={9} o={0.7} />
      <path d="M45 62 L45 52 Q50 48.5 55 52 L55 62 Z" fill="#ffc768" {...thin} />
      <path d="M45 52 Q47 56 45.6 62 M55 52 Q53 56 54.4 62" stroke={tone.roofSide} strokeWidth={0.5} fill="none" />
      <rect x={46.6} y={58} width={6.8} height={4} fill={WOOD.base} {...thin} />
      <Coin x={48.6} y={57.4} r={0.9} />
      <Coin x={51.4} y={57.4} r={0.9} />
      {tri}
      <path d={`M${peak[0]} ${peak[1]} L65 46 L57 46 Z`} fill={tone.roofSide} opacity={0.35} />
      <path d={`M${peak[0]} ${peak[1]} L35.6 45.6`} stroke={MOONRIM} strokeWidth={0.5} opacity={0.7} />
      {scallops}
      <Pennant x={50} y={21} len={9} wid={2.8} pole={6} />
      {/* 灯串 */}
      <LanternString x1={50} y1={28} x2={12} y2={43} sag={3} n={6} colors={[LIT, '#f08a5a', LIT]} />
      <LanternString x1={50} y1={28} x2={83} y2={36} sag={2.6} n={5} colors={[LIT, '#f08a5a', LIT]} />
      <Glow x={30} y={38} r={3} o={0.5} />
      <Glow x={66} y={35} r={3} o={0.5} />
    </g>
  );
}

/** 信风交易所：柱廊大厅 + 金色穹顶与风向箭 + 两根挂长旗的旗杆。 */
export function Exchange({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  return (
    <g>
      <WindLines lines={['M4 30 q10 -3 20 -1', 'M2 36 q8 -2 14 0', 'M70 10 q8 -2 16 0']} o={0.4} />
      <Isle cx={50} top={61} w={34} depth={15} seed={seed} />
      {/* 旗杆 */}
      <line x1={21} y1={60} x2={21} y2={13} stroke={BRASS.dark} strokeWidth={0.8} />
      <line x1={79} y1={59} x2={79} y2={16} stroke={BRASS.dark} strokeWidth={0.8} />
      <path d="M21 13.5 Q28 11 35 14.5 Q31 16.5 35.5 19 Q28 17.5 21 20 Z" fill={tone.roof} {...thin} />
      <circle cx={27} cy={16.4} r={1.3} fill={CREAM} />
      <path d="M79 16.5 Q86 14 94 17 Q90 19 94.5 21.5 Q86 20.5 79 23 Z" fill={CREAM} {...thin} />
      <path d="M79 19 Q86 17 92 19.4" stroke={tone.roof} strokeWidth={0.9} fill="none" />
      <circle cx={21} cy={12.6} r={0.8} fill={BRASS.light} />
      <circle cx={79} cy={15.6} r={0.8} fill={BRASS.light} />
      <Steps cx={50} y={61} w={50} n={2} step={1.3} inset={1.5} />
      {/* 主殿 */}
      <Block x={28} y={40} w={44} h={18.4} d={5} />
      <rect x={29.5} y={41.5} width={41} height={16.9} fill="#3a2838" />
      {[0, 1, 2, 3, 4].map((i) => (
        <Win key={i} x={32.4 + i * 7.6} y={45} w={2.8} h={8} mullion />
      ))}
      <Glow x={50} y={52} r={10} o={0.35} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 29.4 + i * 7.6;
        return (
          <g key={i}>
            <rect x={x} y={41.6} width={2.6} height={16.8} fill={u('wall')} {...thin} />
            <rect x={x + 1.7} y={41.6} width={0.9} height={16.8} fill={tone.side} opacity={0.6} />
            <rect x={x - 0.5} y={41} width={3.6} height={1} fill={tone.wallHi} {...thin} />
            <rect x={x - 0.5} y={57.6} width={3.6} height={0.9} fill={tone.wallHi} {...thin} />
          </g>
        );
      })}
      <path d="M26.5 37.4 H73.5 L72 40.6 H28 Z" fill={u('wall')} {...ln} />
      <path d="M73.5 37.4 l5 -2.5 V38 L72 40.6 Z" fill={tone.side} {...thin} />
      <path d="M28.6 39 H71.4" stroke={tone.roof} strokeWidth={0.9} />
      {/* 鼓座与穹顶 */}
      <Block x={39} y={30.4} w={22} h={7} d={3} />
      {[42, 46.6, 51.2, 55.8].map((x) => (
        <Win key={x} x={x} y={32} w={2} h={3.6} glow={false} />
      ))}
      <Dome cx={50} y={30.4} r={11.5} ry={10.5} />
      {/* 风向箭 */}
      <line x1={50} y1={13.6} x2={50} y2={9.5} stroke={BRASS.base} strokeWidth={0.5} />
      <path d="M45 9.5 H55 M55 9.5 l-1.8 -1.2 M55 9.5 l-1.8 1.2 M45 9.5 l-1.2 -1.4 M45 9.5 l-1.2 1.4" stroke={BRASS.light} strokeWidth={0.6} fill="none" strokeLinecap="round" />
      <Door x={47.6} y={58.4} w={4.8} h={8} lit />
    </g>
  );
}

/** 天桥银庄：两座塔楼由拱桥相连，桥心是挂金币招牌的银庄。 */
export function BridgeBank({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  return (
    <g>
      <Isle cx={19} top={64} w={14} depth={10} seed={seed} />
      <Isle cx={81} top={60} w={15} depth={12} seed={seed + 7} crystal={false} />
      {/* 左塔 */}
      <Block x={12} y={30} w={12} h={34} d={3} />
      <Spire cx={18} y={30} w={15} h={12} />
      <Win x={16.6} y={35} w={2.6} h={4} />
      <Win x={16.6} y={52} w={2.6} h={4} />
      <Door x={16} y={64} w={4} h={5.4} />
      {/* 右塔 */}
      <Block x={75} y={27} w={12} h={33} d={3} />
      <Dome cx={81} y={27} r={7.4} ry={7} />
      <Win x={79.6} y={32} w={2.6} h={4} />
      <Win x={79.6} y={50} w={2.6} h={4} />
      {/* 桥 */}
      <path d="M24 49.5 Q49.5 63 75 49.5" fill="none" stroke={tone.side} strokeWidth={2.4} />
      <path d="M24 49.5 Q49.5 63 75 49.5" fill="none" stroke={INKL} strokeWidth={0.4} transform="translate(0 1.3)" />
      {[30, 36, 42, 49.5, 57, 63, 69].map((x) => {
        const t = (x - 24) / 51;
        const y = (1 - t) * (1 - t) * 49.5 + 2 * (1 - t) * t * 63 + t * t * 49.5;
        return <line key={x} x1={x} y1={46.6} x2={x} y2={y - 0.6} stroke={tone.side} strokeWidth={0.8} />;
      })}
      <path d="M24 44 l2 -1 H77 l-2 1 Z" fill={tone.wallHi} {...thin} />
      <rect x={24} y={44} width={51} height={2.8} fill={u('wall')} {...ln} />
      {[28, 33, 66, 71].map((x) => (
        <rect key={x} x={x} y={41} width={0.6} height={3} fill={BRASS.dark} />
      ))}
      <path d="M28 41.4 H35 M64 41.4 H73" stroke={BRASS.dark} strokeWidth={0.4} />
      <Lantern x={33} y={46.8} cord={2.6} />
      <Lantern x={66} y={46.8} cord={2.6} />
      {/* 银庄 */}
      <Block x={39} y={31} w={21} h={13} d={3.5} />
      <HipRoof x={39} y={31} w={21} h={6} d={3.5} />
      <Win x={41.4} y={34.6} w={2.8} h={4.2} mullion arch={false} />
      <Win x={54.8} y={34.6} w={2.8} h={4.2} mullion arch={false} />
      <Door x={47.4} y={44} w={4.4} h={7} lit />
      {/* 金币招牌 */}
      <line x1={49.5} y1={25} x2={49.5} y2={22} stroke={BRASS.dark} strokeWidth={0.6} />
      <Glow x={49.5} y={17} r={9} o={0.5} />
      <Coin x={49.5} y={17} r={5} gold={u('gold')} />
      <Pennant x={18} y={14} len={7} wid={2} pole={3.6} />
    </g>
  );
}

/** 金锚商会：阶梯山墙的大会馆，立面嵌巨大金锚，两翼垂挂商会旗。 */
export function AnchorGuild({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  const stepped = 'M35 32 V28 H37.6 V24 H40.2 V20 H42.8 V16 H57.2 V20 H59.8 V24 H62.4 V28 H65 V32 Z';
  return (
    <g>
      <Isle cx={50} top={61} w={35} depth={15} seed={seed} />
      {/* 两翼 */}
      <Block x={17} y={44} w={18} h={17} d={0} />
      <HipRoof x={17} y={44} w={18} h={6} d={0} />
      <Block x={65} y={44} w={18} h={17} d={4} />
      <HipRoof x={65} y={44} w={18} h={6} d={4} />
      <Win x={20} y={48} w={2.6} h={5} mullion />
      <Win x={27} y={48} w={2.6} h={5} mullion />
      <Win x={69} y={48} w={2.6} h={5} mullion />
      <Win x={76} y={48} w={2.6} h={5} mullion />
      {/* 主馆 */}
      <path d="M65 32 l4 -2 V59 l-4 2 Z" fill={tone.side} {...ln} />
      <path d="M57.2 16 l3 -1.5 L69 30 L65 32 Z" fill={tone.roofSide} {...ln} />
      <rect x={35} y={32} width={30} height={29} fill={u('wall')} {...ln} />
      <path d={stepped} fill={u('wall')} {...ln} />
      <path d="M35 28 H37.6 V24 H40.2 V20 H42.8 V16 H57.2 V20 H59.8 V24 H62.4 V28 H65" fill="none" stroke={tone.roof} strokeWidth={1.3} />
      <path d="M35.4 60 V28.4 H37.6 V24.4 H40.2 V20.4 H42.8 V16.4 H50" fill="none" stroke={MOONRIM} strokeWidth={0.4} opacity={0.6} />
      {/* 金锚徽 */}
      <circle cx={50} cy={29} r={9} fill={tone.roofSide} {...ln} />
      <circle cx={50} cy={29} r={8} fill="none" stroke={BRASS.light} strokeWidth={0.4} opacity={0.8} />
      <Glow x={50} y={29} r={11} o={0.35} />
      <Anchor x={50} y={29.5} s={0.95} stroke={u('gold')} />
      {/* 立面 */}
      <rect x={35} y={40} width={30} height={1.2} fill={tone.roof} {...thin} />
      <Win x={38} y={44} w={3} h={6} mullion />
      <Win x={59} y={44} w={3} h={6} mullion />
      <Door x={45.5} y={61} w={9} h={11} lit />
      <path d="M45.5 61 V54.5 A4.5 4.5 0 0 1 54.5 54.5 V61" fill="none" stroke={BRASS.base} strokeWidth={0.8} />
      <LampPost x={42} y={61} h={7} />
      <LampPost x={58} y={61} h={7} />
      {/* 商会垂旗 */}
      {[22.5, 73.5].map((x) => (
        <g key={x}>
          <path d={`M${x} 52 H${x + 4.4} V60 L${x + 2.2} 58.4 L${x} 60 Z`} fill={tone.roof} {...thin} />
          <circle cx={x + 2.2} cy={55} r={0.9} fill={BRASS.light} />
        </g>
      ))}
      <Pennant x={50} y={8} len={8} wid={2.6} pole={8} />
    </g>
  );
}
