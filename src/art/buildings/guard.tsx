// 卫所 5 座：瞭望桅台、缆索哨站、风炮台、巡云舰坞、铁锚要塞。
import type { ReactNode } from 'react';
import { Isle, useArt } from '../scenery';
import { Anchor, BRASS, Block, Crenel, Door, Glow, HipRoof, INKL, IRON, LIT, LIT_HI, LampPost, MOONRIM, Pennant, Rope, STONE, Spire, WOOD, Win, WindLines, ln, thin } from './kit';

const SAIL = '#f1e8d6';

/** 瞭望桅台：高桅杆挂鼓风横帆，桅斗探照灯扫向夜空，岛上有哨屋与警钟架。 */
export function LookoutMast({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  const ratlines: ReactNode[] = [];
  for (let i = 1; i < 9; i++) {
    const t = i / 9;
    const ya = 46 + t * 15;
    ratlines.push(<line key={i} x1={53 - t * 15} y1={ya} x2={59 + t * 12} y2={ya} stroke={INKL} strokeWidth={0.25} opacity={0.55} />);
  }
  return (
    <g>
      {/* 探照光束 */}
      <path d="M53 12 L0 -2 L0 16 Z" fill="#fff3c4" opacity={0.1} />
      <path d="M53 12 L2 2 L2 11 Z" fill="#fff3c4" opacity={0.16} />
      <Isle cx={50} top={62} w={30} depth={13} seed={seed} />
      {/* 下段绳梯 */}
      <path d="M54 46 L38 62 M58 46 L71 62" stroke={INKL} strokeWidth={0.45} />
      {ratlines}
      {/* 桅杆 */}
      <rect x={55} y={3} width={2.4} height={59} fill={WOOD.base} {...thin} />
      <rect x={56.5} y={3} width={0.9} height={59} fill={WOOD.dark} />
      {/* 上横桁与鼓风帆 */}
      <rect x={43} y={21} width={26} height={1.3} rx={0.6} fill={WOOD.dark} {...thin} />
      <rect x={45} y={43.6} width={22} height={1.2} rx={0.6} fill={WOOD.dark} {...thin} />
      <path d="M44 22.3 L68 22.3 Q74 33 66 43.6 L46 43.6 Q50 33 44 22.3 Z" fill={SAIL} {...ln} />
      <path d="M62 22.3 L68 22.3 Q74 33 66 43.6 L61 43.6 Q66 33 62 22.3 Z" fill="#d9c8a8" opacity={0.7} />
      <path d="M45.6 27 Q58 26 70.4 27.6 M47.6 33 Q58 32 71.4 33.4 M47.6 39 Q58 38.4 69.6 39.6" fill="none" stroke={tone.roof} strokeWidth={1.5} />
      <circle cx={57.8} cy={32.8} r={3} fill={tone.roof} {...thin} />
      <path d="M57.8 30.6 V35 M55.8 32.8 H59.8" stroke={BRASS.light} strokeWidth={0.6} />
      <Rope x1={43.4} y1={21.6} x2={55} y2={9} sag={0} w={0.3} />
      <Rope x1={68.6} y1={21.6} x2={57.4} y2={9} sag={0} w={0.3} />
      {/* 桅斗 */}
      <Glow x={53} y={12} r={6} />
      <path d="M50 9.4 H63 L61.8 15.6 H51.2 Z" fill={WOOD.base} {...ln} />
      <path d="M50.2 11 H62.8" stroke={tone.roof} strokeWidth={1.2} />
      <path d="M58.4 9.4 L63 9.4 L61.8 15.6 L58.4 15.6 Z" fill={WOOD.dark} opacity={0.4} />
      <rect x={50.6} y={10.8} width={3} height={2.8} rx={0.7} fill={LIT_HI} {...thin} />
      <Pennant x={56.2} y={1.4} len={16} wid={3.4} pole={0} />
      {/* 哨屋 */}
      <Block x={24} y={48} w={17} h={14} d={4} />
      <HipRoof x={24} y={48} w={17} h={6} d={4} />
      <Door x={30.4} y={62} w={4.4} h={6.6} />
      <Win x={25.8} y={51.4} w={2.6} h={3.6} arch={false} mullion />
      <Win x={36.4} y={51.4} w={2.6} h={3.6} arch={false} mullion />
      {/* 警钟架 */}
      <path d="M68 62 V52 M76 62 V52 M67 52 H77" stroke={WOOD.dark} strokeWidth={0.9} />
      <path d="M70.6 56.6 Q70.6 53.4 72 53.2 Q73.4 53.4 73.4 56.6 L74 57.2 H70 Z" fill={u('gold')} {...thin} />
      <line x1={72} y1={52} x2={72} y2={53.2} stroke={INKL} strokeWidth={0.3} />
      <WindLines lines={['M74 14 q8 -2 16 0', 'M78 46 q6 -1.5 12 0']} o={0.35} />
    </g>
  );
}

/** 缆索哨站：格构缆塔撑起主缆，大号缆车挂在缆上，哨屋前有绞盘。 */
export function CablePost({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  return (
    <g>
      {/* 主缆 */}
      <path d="M-2 10 Q30 24 64 17.4 Q84 14 102 26" fill="none" stroke={IRON.dark} strokeWidth={1} />
      <path d="M-2 14.4 Q30 28.4 64 21.4 Q84 18 102 30" fill="none" stroke={IRON.dark} strokeWidth={0.5} opacity={0.8} />
      <Isle cx={50} top={62} w={30} depth={13} seed={seed} />
      {/* 缆塔 */}
      <path d="M57 62 L62 18 M74 62 L67 18" stroke={IRON.base} strokeWidth={1.3} />
      <g stroke={IRON.base} strokeWidth={0.5}>
        {[0, 1, 2, 3, 4].map((i) => {
          const y0 = 62 - i * 8.8;
          const y1 = y0 - 8.8;
          const l = (y: number) => 57 + (62 - y) * (5 / 44);
          const r = (y: number) => 74 - (62 - y) * (7 / 44);
          return <path key={i} d={`M${l(y0)} ${y0} L${r(y1)} ${y1} M${r(y0)} ${y0} L${l(y1)} ${y1} M${l(y1)} ${y1} H${r(y1)}`} />;
        })}
      </g>
      <rect x={60.4} y={15.6} width={8.2} height={2.4} fill={IRON.dark} {...thin} />
      <circle cx={64.5} cy={16.6} r={2.8} fill={u('gold')} {...thin} />
      <circle cx={64.5} cy={16.6} r={0.9} fill={BRASS.dark} />
      <Glow x={69} y={13} r={4} o={0.9} />
      <circle cx={69} cy={13} r={1} fill="#ff6a4a" />
      <Pennant x={64.5} y={6} len={9} wid={2.6} pole={8} />
      {/* 缆车 */}
      <circle cx={21} cy={18.4} r={1.2} fill={IRON.base} {...thin} />
      <circle cx={25} cy={19.6} r={1.2} fill={IRON.base} {...thin} />
      <path d="M23 19.4 V25" stroke={IRON.dark} strokeWidth={0.9} />
      <rect x={20.6} y={24.6} width={4.8} height={1.4} fill={IRON.dark} />
      <Glow x={23} y={31} r={11} o={0.55} />
      <path d="M12 26 Q23 23.6 34 26 L34 37.6 Q23 39.4 12 37.6 Z" fill={u('roof')} {...ln} />
      <path d="M12.2 31.8 Q23 30 33.8 31.8" stroke={u('gold')} strokeWidth={0.8} fill="none" />
      {[14, 19.4, 24.8].map((x) => (
        <rect key={x} x={x} y={27} width={4} height={3.6} fill={LIT} {...thin} />
      ))}
      <path d="M29.6 25.4 Q33.4 25.6 34 26.6 L34 37.6 Q32 38.2 29.6 38.4 Z" fill={tone.roofSide} opacity={0.45} />
      <path d="M12.6 36.6 V26.6 Q18 24.8 24 24.6" fill="none" stroke={MOONRIM} strokeWidth={0.45} opacity={0.7} />
      {/* 哨屋 */}
      <Block x={27} y={46} w={22} h={16} d={4} />
      <HipRoof x={27} y={46} w={22} h={6.4} d={4} />
      <Door x={35.8} y={62} w={4.4} h={7} lit />
      <Win x={29.6} y={49.6} w={3} h={4} arch={false} mullion />
      <Win x={43.4} y={49.6} w={3} h={4} arch={false} mullion />
      <path d="M27 56 H49" stroke={tone.roof} strokeWidth={1} />
      {/* 绞盘 */}
      <rect x={50} y={54.6} width={5.6} height={7.4} rx={1.2} fill={u('iron')} {...ln} />
      {[56, 57.6, 59.2, 60.8].map((y) => (
        <line key={y} x1={50.2} y1={y} x2={55.4} y2={y} stroke={IRON.dark} strokeWidth={0.45} />
      ))}
      <path d="M55.4 56 L63.6 19" stroke={IRON.dark} strokeWidth={0.55} />
      <Rope x1={80} y1={62} x2={68} y2={18} sag={0} color={IRON.dark} w={0.45} />
      <Rope x1={20} y1={62} x2={60.6} y2={18} sag={0} color={IRON.dark} w={0.3} o={0.5} />
      <LampPost x={23} y={62} h={8} />
    </g>
  );
}

/** 风炮台：圆形炮垒，顶上斜指的大口径风炮喷出旋风；侧立鼓满风的帆桅为炮供风。 */
export function GaleBattery({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  const merlons: ReactNode[] = [];
  for (let i = 0; i < 8; i++) {
    const x = 27.6 + i * 6;
    merlons.push(<rect key={i} x={x} y={44.4} width={3.4} height={3.2} fill={u('wall')} {...thin} />);
  }
  return (
    <g>
      <Isle cx={50} top={63} w={33} depth={14} seed={seed} />
      {/* 帆桅 */}
      <rect x={19.2} y={5} width={2} height={54} fill={WOOD.base} {...thin} />
      <rect x={20.4} y={5} width={0.8} height={54} fill={WOOD.dark} />
      <rect x={12} y={9} width={16} height={1.1} rx={0.5} fill={WOOD.dark} {...thin} />
      <rect x={11} y={27} width={18} height={1.1} rx={0.5} fill={WOOD.dark} {...thin} />
      <rect x={12.6} y={44} width={15} height={1} rx={0.5} fill={WOOD.dark} {...thin} />
      <path d="M12.4 10.1 H27.6 Q34 18 28.8 27 H11.6 Q16 18 12.4 10.1 Z" fill={SAIL} {...ln} />
      <path d="M23.6 10.1 H27.6 Q34 18 28.8 27 H25 Q29 18 23.6 10.1 Z" fill="#d9c8a8" opacity={0.7} />
      <path d="M13.4 14.6 Q22 13.8 30.2 15 M13.8 21.6 Q22 21 30.6 22" fill="none" stroke={tone.roof} strokeWidth={1.8} />
      <path d="M11.6 28.1 H28.4 Q34 36 27.6 44 H12.6 Q16.6 36 11.6 28.1 Z" fill={SAIL} {...ln} />
      <path d="M24 28.1 H28.4 Q34 36 27.6 44 H24.2 Q28.4 36 24 28.1 Z" fill="#d9c8a8" opacity={0.7} />
      <path d="M13 35.6 Q22 35 30.6 36.4" fill="none" stroke={tone.roof} strokeWidth={1.8} />
      <circle cx={21} cy={18.4} r={2.4} fill={tone.roof} {...thin} />
      <path d="M19.4 18.4 H22.6 M21 16.8 V20" stroke={BRASS.light} strokeWidth={0.5} />
      <WindLines lines={['M0 14 q4 -1 8 0', 'M0 22 q4 -1 9 0', 'M0 36 q4 -1 9 0']} o={0.5} />
      <Pennant x={20.2} y={3} len={9} wid={2.4} pole={2} />
      {/* 供风管 */}
      <path d="M21.2 46 Q32 46 40 43" fill="none" stroke={BRASS.dark} strokeWidth={2} />
      <path d="M21.2 46 Q32 46 40 43" fill="none" stroke={BRASS.base} strokeWidth={0.9} />
      {/* 炮垒 */}
      <path d="M26 47.6 H74 V60 Q50 64.4 26 60 Z" fill={u('wall')} {...ln} />
      <path d="M62 47.6 H74 V60 Q68 61.6 62 62.2 Z" fill={tone.side} opacity={0.8} />
      <path d="M26.5 59.4 V48.2 H52" fill="none" stroke={MOONRIM} strokeWidth={0.45} opacity={0.6} />
      <ellipse cx={50} cy={47.6} rx={24} ry={2.4} fill={tone.side} {...thin} />
      {merlons}
      <path d="M26 53 Q50 56 74 53" fill="none" stroke={tone.roof} strokeWidth={1.4} />
      {[34, 46, 58].map((x) => (
        <rect key={x} x={x} y={55.6} width={3} height={1.6} rx={0.6} fill="#2a1a24" {...thin} />
      ))}
      <Door x={47.4} y={62} w={5} h={5.4} />
      {/* 风炮 */}
      <path d="M44 47 L47 41 H57 L60 47 Z" fill={IRON.dark} {...ln} />
      <circle cx={52} cy={42} r={3.2} fill={u('iron')} {...ln} />
      <g transform="translate(52 41.6) rotate(-34)">
        <path d="M-4 -3 L20 -2.4 L20 2.4 L-4 3 Z" fill={u('iron')} {...ln} />
        <rect x={4} y={-3.2} width={1.6} height={6.4} fill={BRASS.base} {...thin} />
        <rect x={12} y={-2.9} width={1.4} height={5.8} fill={BRASS.base} {...thin} />
        <path d="M20 -4.4 L24 -5.4 L24 5.4 L20 4.4 Z" fill={BRASS.base} {...ln} />
        <ellipse cx={24} cy={0} rx={1} ry={5.4} fill="#1e1a2e" {...thin} />
        <path d="M-3 -2.2 L19 -1.8" stroke={MOONRIM} strokeWidth={0.45} opacity={0.75} />
      </g>
      {/* 旋风 */}
      <g fill="none" stroke="#e8f0ff" strokeLinecap="round">
        <path d="M74 25 Q80 18 88 20 Q94 22 92 27 Q89 31 85 27 Q83 24 87 23" strokeWidth={1} opacity={0.85} />
        <path d="M75 24 Q82 12 96 12" strokeWidth={0.7} opacity={0.6} />
        <path d="M76 27.4 Q86 32 98 28" strokeWidth={0.7} opacity={0.55} />
        <path d="M78 18 Q82 10 90 8" strokeWidth={0.5} opacity={0.45} />
      </g>
      <Pennant x={74} y={44} len={6} wid={2} pole={3.6} />
    </g>
  );
}

/** 巡云舰坞：拱形机库 + 系在泊塔上的红白巡逻飞艇。 */
export function PatrolDock({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  const outer = 'M10 62 V46 A19 18 0 0 1 48 46 V62 Z';
  const inner = 'M14.4 62 V47 A14.6 13.6 0 0 1 43.6 47 V62 Z';
  return (
    <g>
      <Isle cx={44} top={62} w={35} depth={14} seed={seed} />
      {/* 机库后延 */}
      <path d="M29 28 l6 -3 A19 18 0 0 1 54 43 V59 l-6 3 V46 A19 18 0 0 0 29 28 Z" fill={tone.side} {...ln} />
      {[0.25, 0.5, 0.75].map((f) => (
        <path key={f} d={`M${29 + 19 * f * 1.0} ${28 + f * 5} l6 -3`} stroke={INKL} strokeWidth={0.3} opacity={0.5} />
      ))}
      <path d={`${outer} ${inner}`} fill={u('wall')} fillRule="evenodd" {...ln} />
      <path d={inner} fill="#1c1530" />
      <Glow x={29} y={56} r={13} o={0.55} />
      {/* 库内龙骨与小艇 */}
      {[20, 29, 38].map((x) => (
        <line key={x} x1={x} y1={36} x2={x} y2={62} stroke="#3a2e52" strokeWidth={0.5} />
      ))}
      <ellipse cx={29} cy={50} rx={10} ry={3.4} fill={tone.roofSide} opacity={0.8} />
      <path d="M10.6 46 A18.4 17.4 0 0 1 28 28.6" fill="none" stroke={MOONRIM} strokeWidth={0.5} opacity={0.65} />
      {[14, 20, 29, 38, 44].map((x, i) => (
        <circle key={x} cx={x} cy={[38, 32, 29.6, 32, 38][i]} r={0.6} fill={LIT} />
      ))}
      <path d="M10 46 H48" stroke={tone.roof} strokeWidth={1.1} />
      <Pennant x={29} y={21} len={9} wid={2.6} pole={7} />
      {/* 泊塔 */}
      <path d="M66 62 L67.4 36 M71 62 L69.6 36" stroke={IRON.base} strokeWidth={0.9} />
      <path d="M66.4 56 L70.6 50 M70.6 56 L66.4 50 M66.8 48 L70.2 42 M70.2 48 L66.8 42" stroke={IRON.base} strokeWidth={0.4} />
      <path d="M67.4 36 H69.6 L70 34 H67 Z" fill={IRON.dark} />
      <path d="M68.5 34 L68.5 32" stroke={IRON.dark} strokeWidth={0.8} />
      {/* 飞艇 */}
      <g>
        <path d="M56 21.6 L50 15 L53.6 15 L59.6 20.6 Z" fill={tone.roofSide} {...thin} />
        <path d="M56 32.4 L50 39 L53.6 39 L59.6 33.4 Z" fill={tone.roofSide} {...thin} />
        <path d="M55 27 Q57 18 74 18 Q90 18.4 95 27 Q90 35.6 74 36 Q57 36 55 27 Z" fill={u('roof')} {...ln} />
        <path d="M56.2 24 Q60 22.4 74 22.4 Q88 22.6 93.4 24.6 L94.2 26 Q88 24.4 74 24.4 Q60 24.4 55.6 25.8 Z" fill="#f4f0ee" opacity={0.95} />
        <path d="M74 36 Q90 35.6 95 27 Q88 31.4 74 32 Q61 32 55.6 28.6 Q57 36 74 36 Z" fill={tone.roofSide} opacity={0.55} />
        <path d="M59 22 Q66 19 76 19.2" fill="none" stroke={MOONRIM} strokeWidth={0.55} opacity={0.75} />
        <circle cx={95.4} cy={27} r={0.9} fill={LIT} />
        <path d="M96 27 L102 22 L102 32 Z" fill="#fff3c4" opacity={0.25} />
        {/* 吊舱 */}
        <path d="M66 35.4 L67.4 38 M80 35.4 L78.6 38" stroke={INKL} strokeWidth={0.35} />
        <path d="M64.6 38 H82 Q82.6 41.4 79.6 42 H67 Q64.6 41.4 64.6 38 Z" fill={IRON.base} {...ln} />
        {[67.4, 70.6, 73.8, 77].map((x) => (
          <rect key={x} x={x} y={38.8} width={1.8} height={1.4} fill={LIT} />
        ))}
        <path d="M82 40 L86 41.4" stroke={IRON.dark} strokeWidth={0.9} strokeLinecap="round" />
        <Glow x={73} y={40} r={6} o={0.35} />
        <path d="M68.5 32 L71 38" stroke={INKL} strokeWidth={0.35} />
      </g>
      <WindLines lines={['M60 48 q8 -2 16 0', 'M78 52 q6 -1.5 12 0']} o={0.3} />
    </g>
  );
}

/** 铁锚要塞：石砌主堡嵌巨型铁锚徽，两侧红顶圆塔，城墙间垂挂铁链。 */
export function IronanchorKeep({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  const tower = (x: number, y: number, w: number, key: string) => (
    <g key={key}>
      <rect x={x} y={y} width={w} height={60.6 - y} fill={STONE.light} {...ln} />
      <rect x={x + w * 0.62} y={y} width={w * 0.38} height={60.6 - y} fill={STONE.side} opacity={0.75} />
      <path d={`M${x + 0.5} ${60} V${y + 0.5}`} stroke={MOONRIM} strokeWidth={0.45} opacity={0.6} />
      <rect x={x - 0.8} y={y - 1.6} width={w + 1.6} height={1.8} fill={STONE.base} {...thin} />
      <Spire cx={x + w / 2} y={y - 1.6} w={w + 3} h={11} />
      <Win x={x + w / 2 - 1} y={y + 5} w={2} h={3.4} />
      <Win x={x + w / 2 - 1} y={y + 14} w={2} h={3.4} />
    </g>
  );
  return (
    <g>
      <Isle cx={50} top={61} w={35} depth={13} seed={seed} />
      {/* 主堡 */}
      <Block x={38} y={20} w={24} h={26} d={4} fill={STONE.light} side={STONE.side} />
      <Crenel x={37.4} y={20} w={25.2} n={6} h={2.6} fill={STONE.light} />
      <path d="M62 20 l4 -2 v-2.6 l-1.4 0.7 v1.4 l-1.2 0.6 v-1.4 l-1.4 0.7 Z" fill={STONE.side} {...thin} />
      <circle cx={50} cy={32} r={9.4} fill={IRON.dark} {...ln} />
      <circle cx={50} cy={32} r={8.2} fill="none" stroke={tone.roof} strokeWidth={0.8} />
      <Anchor x={50} y={32.6} s={0.92} stroke={u('iron')} />
      <Pennant x={50} y={5} len={10} wid={3} pole={12} />
      {/* 侧塔 */}
      {tower(18, 32, 12, 'l')}
      {tower(70, 30, 12, 'r')}
      {/* 城墙 */}
      <Block x={30} y={46} w={40} h={14.6} d={0} fill={STONE.light} />
      <Crenel x={30} y={46} w={40} n={9} h={2.2} fill={STONE.light} />
      <path d="M30 51 H70" stroke={STONE.dark} strokeWidth={0.3} opacity={0.6} />
      <path d="M30 55.6 H70" stroke={STONE.dark} strokeWidth={0.3} opacity={0.6} />
      {/* 城门 */}
      <Glow x={50} y={56} r={8} o={0.5} />
      <path d="M44.6 60.6 V54 A5.4 5.4 0 0 1 55.4 54 V60.6 Z" fill="#2a1a24" {...ln} />
      <path d="M46.4 51 V60.6 M48.2 49.4 V60.6 M50 48.8 V60.6 M51.8 49.4 V60.6 M53.6 51 V60.6 M44.8 53 H55.2 M44.6 56 H55.4 M44.6 59 H55.4" stroke={IRON.base} strokeWidth={0.4} />
      {/* 红色垂旗 */}
      {[33, 63].map((x) => (
        <g key={x}>
          <path d={`M${x} 46.6 H${x + 4} V56 L${x + 2} 54.4 L${x} 56 Z`} fill={tone.roof} {...thin} />
          <path d={`M${x + 2} 48.4 v3.6 M${x + 1} 49.4 h2`} stroke={BRASS.light} strokeWidth={0.4} />
        </g>
      ))}
      {/* 铁链 */}
      <path d="M30 40 Q34 46 38 41" fill="none" stroke={IRON.light} strokeWidth={0.8} strokeDasharray="1.2 0.6" />
      <path d="M62 41 Q66 46 70 40" fill="none" stroke={IRON.light} strokeWidth={0.8} strokeDasharray="1.2 0.6" />
      <LampPost x={41.4} y={61} h={6} />
      <LampPost x={58.6} y={61} h={6} />
    </g>
  );
}
