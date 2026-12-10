// 星学 5 座：观星亭、风图书坊、罗盘工坊、浮石学宫、以太实验塔。
import type { ReactNode } from 'react';
import { Isle, useArt } from '../scenery';
import { BRASS, Block, Cloud, CoolGlow, Door, Dome, GableEnd, Glow, HipRoof, INKL, LIT, MOONRIM, Rope, STONE, Sparkle, Spire, Steps, WOOD, Win, WindLines, ln, thin } from './kit';

const PARCH = '#efe2c4';

/** 观星亭：圆顶敞亭 + 三脚架上的黄铜大望远镜 + 星轨。 */
export function StarPavilion({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  return (
    <g>
      {/* 星轨 */}
      <g fill="none" stroke={tone.roofHi} strokeWidth={0.4} opacity={0.45} strokeLinecap="round">
        {[5, 9, 13, 17].map((r) => (
          <path key={r} d={`M${84 - r} 12 A${r} ${r} 0 0 1 ${84 + r * 0.7} ${12 - r * 0.7}`} />
        ))}
      </g>
      <Sparkle x={84} y={12} r={2.2} />
      <g stroke={tone.roofHi} strokeWidth={0.35} opacity={0.6}>
        <path d="M14 22 L22 17 L30 20 L36 14" fill="none" />
      </g>
      {[[14, 22], [22, 17], [30, 20], [36, 14]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={0.8} fill="#fff6da" />
      ))}
      <Isle cx={48} top={62} w={30} depth={14} seed={seed} />
      {/* 亭台基座 */}
      <path d="M22 58.6 V61 A17 3.4 0 0 0 56 61 V58.6 Z" fill={STONE.base} {...ln} />
      <ellipse cx={39} cy={58.6} rx={17} ry={3.4} fill={STONE.light} {...ln} />
      {/* 后柱 */}
      <rect x={32.6} y={40} width={1.4} height={18} fill={tone.side} {...thin} />
      <rect x={44.4} y={40} width={1.4} height={18} fill={tone.side} {...thin} />
      {/* 亭内：星盘桌与灯 */}
      <Glow x={39} y={52} r={9} o={0.65} />
      <rect x={35} y={53.4} width={8} height={1.2} fill={WOOD.base} {...thin} />
      <path d="M36 54.6 V58 M42 54.6 V58" stroke={WOOD.dark} strokeWidth={0.6} />
      <circle cx={39} cy={50.6} r={2.6} fill="none" stroke={BRASS.base} strokeWidth={0.5} />
      <ellipse cx={39} cy={50.6} rx={2.6} ry={1} fill="none" stroke={BRASS.light} strokeWidth={0.4} transform="rotate(-25 39 50.6)" />
      <circle cx={39} cy={50.6} r={0.8} fill={LIT} />
      {/* 栏杆 */}
      <path d="M25 54 H53" stroke={WOOD.dark} strokeWidth={0.6} />
      {[28, 31, 47, 50].map((x) => (
        <line key={x} x1={x} y1={54} x2={x} y2={58.8} stroke={WOOD.dark} strokeWidth={0.4} />
      ))}
      {/* 前柱 */}
      <rect x={24.4} y={40} width={2} height={19.6} fill={u('wall')} {...thin} />
      <rect x={51.6} y={40} width={2} height={19.6} fill={tone.side} {...thin} />
      <Dome cx={39} y={40} r={17} ry={12} finial={false} />
      <path d="M24 41.4 Q39 44 54 41.4" fill="none" stroke={BRASS.base} strokeWidth={0.6} />
      {[27, 33, 39, 45, 51].map((x) => (
        <path key={x} d={`M${x} ${41.8 + (x === 39 ? 0.8 : 0.4)} l0.8 1.2 l0.8 -1.2`} fill={BRASS.base} />
      ))}
      <Sparkle x={39} y={24.4} r={2.6} fill={BRASS.light} />
      {/* 望远镜 */}
      <path d="M71 46 L64 61 M71 46 L77.6 61 M71 46 L71.6 61" stroke={WOOD.dark} strokeWidth={0.8} strokeLinecap="round" />
      <circle cx={71} cy={46} r={1.2} fill={BRASS.dark} {...thin} />
      <g transform="translate(71 45.4) rotate(-38)">
        <rect x={-11} y={-1.4} width={4} height={2.8} fill={BRASS.dark} {...thin} />
        <path d="M-7.4 -1.9 L18 -3 L18 3 L-7.4 1.9 Z" fill={u('gold')} {...ln} />
        <path d="M-7.4 0.9 L18 1.6 L18 3 L-7.4 1.9 Z" fill={BRASS.dark} opacity={0.45} />
        <rect x={17.4} y={-3.8} width={3.2} height={7.6} rx={0.6} fill={BRASS.base} {...ln} />
        <rect x={3} y={-2.6} width={1.3} height={5.2} fill={BRASS.dark} />
        <rect x={10} y={-2.9} width={1.3} height={5.8} fill={BRASS.dark} />
        <path d="M-6 -1.4 L16 -2.4" stroke={MOONRIM} strokeWidth={0.4} opacity={0.75} />
      </g>
      <Sparkle x={91} y={20} r={1.6} o={0.9} />
    </g>
  );
}

/** 风图书坊：高山墙书坊立面垂挂巨幅风图，纸页与风筝顺风飘出。 */
export function ChartHouse({ seed }: { seed: number }) {
  const { tone } = useArt();
  const sheets: ReactNode[] = [
    [66, 18, 20],
    [74, 26, -15],
    [82, 14, 35],
    [62, 30, -30],
  ].map(([x, y, r], i) => (
    <g key={i} transform={`rotate(${r} ${x} ${y})`}>
      <rect x={x - 2} y={y - 1.5} width={4} height={3} fill={PARCH} {...thin} />
      <path d={`M${x - 1.2} ${y - 0.5} H${x + 1.2} M${x - 1.2} ${y + 0.5} H${x + 0.6}`} stroke={tone.roofSide} strokeWidth={0.3} />
    </g>
  ));
  return (
    <g>
      <WindLines lines={['M4 24 q8 -3 18 -1', 'M8 32 q6 -2 12 0', 'M56 10 q6 -2 12 0']} o={0.4} />
      <Isle cx={48} top={62} w={31} depth={14} seed={seed} />
      {/* 风筝 */}
      <Rope x1={70} y1={44} x2={86} y2={14} sag={4} w={0.3} />
      <path d="M86 8 L89.6 12.4 L86 18 L82.6 12.4 Z" fill={tone.roof} {...thin} />
      <path d="M86 8 L86 18 M82.6 12.4 H89.6" stroke={PARCH} strokeWidth={0.35} />
      <path d="M86 18 q-1 2 0 3.6 q1 1.6 0 3.4" fill="none" stroke={PARCH} strokeWidth={0.4} />
      {sheets}
      {/* 侧屋 */}
      <Block x={57} y={45} w={16} h={17} d={4} />
      <HipRoof x={57} y={45} w={16} h={5.6} d={4} />
      <Win x={60} y={49} w={2.6} h={4.4} mullion arch={false} />
      <Win x={66.4} y={49} w={2.6} h={4.4} mullion arch={false} />
      <Win x={60} y={55.6} w={2.6} h={3.6} arch={false} />
      <Win x={66.4} y={55.6} w={2.6} h={3.6} arch={false} />
      {/* 主楼 */}
      <Block x={30} y={30} w={24} h={32} d={4} />
      <GableEnd x={30} y={30} w={24} h={14} />
      <Win x={40.4} y={21} w={3.2} h={4.4} mullion />
      {/* 羽笔风向标 */}
      <line x1={42} y1={16} x2={42} y2={11} stroke={BRASS.base} strokeWidth={0.5} />
      <path d="M38 10.4 Q43 7.6 48 9.6 Q43 11.2 38 10.4 Z" fill={PARCH} {...thin} />
      <path d="M38.6 10.3 L47.4 9.6" stroke={BRASS.dark} strokeWidth={0.3} />
      {/* 风图挂幅 */}
      <rect x={29} y={32.2} width={26} height={1.2} rx={0.6} fill={BRASS.base} {...thin} />
      <path d="M31 33.4 H53 V51.2 Q48 52.4 42 51.2 Q36 50 31 51.2 Z" fill={PARCH} {...ln} />
      <path d="M46 33.4 H53 V51.2 Q50 51.8 46 51.6 Z" fill="#c9b78f" opacity={0.45} />
      <g transform="translate(42 42)">
        <circle r={5.4} fill="none" stroke={tone.roofSide} strokeWidth={0.35} />
        <path d="M0 -6.6 L1 -1 L6.6 0 L1 1 L0 6.6 L-1 1 L-6.6 0 L-1 -1 Z" fill={tone.roof} stroke={INKL} strokeWidth={0.25} />
        <path d="M0 -6.6 L1 -1 L0 0 Z M6.6 0 L1 1 L0 0 Z M0 6.6 L-1 1 L0 0 Z M-6.6 0 L-1 -1 L0 0 Z" fill={tone.roofSide} />
        <path d="M-3.4 -3.4 L3.4 3.4 M3.4 -3.4 L-3.4 3.4" stroke={tone.roofSide} strokeWidth={0.3} />
        <circle r={0.7} fill={BRASS.base} />
      </g>
      <path d="M32.4 36 q2 -1.4 4 0 t4 0 M44.6 47.6 q2 -1.2 4 0 t3.4 -0.4" fill="none" stroke="#c14a3a" strokeWidth={0.4} />
      <path d="M33 48 l3.4 -1.6 M33 46 l2.4 -1" stroke={tone.roofSide} strokeWidth={0.35} />
      <rect x={29.6} y={51} width={24.8} height={1.1} rx={0.55} fill={BRASS.base} {...thin} />
      <Door x={39.8} y={62} w={4.4} h={7} lit />
      <Win x={33} y={55} w={2.4} h={3.6} />
      <Win x={48.6} y={55} w={2.4} h={3.6} />
    </g>
  );
}

function Gear({ x, y, r, teeth = 8, fill = BRASS.base }: { x: number; y: number; r: number; teeth?: number; fill?: string }) {
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i * Math.PI) / teeth;
    const rr = i % 2 ? r * 0.78 : r;
    const a2 = a + Math.PI / teeth;
    const rr2 = i % 2 ? r * 0.78 : r;
    pts.push(`${(x + Math.cos(a) * rr).toFixed(2)} ${(y + Math.sin(a) * rr).toFixed(2)}`);
    pts.push(`${(x + Math.cos(a2 - 0.08) * rr2).toFixed(2)} ${(y + Math.sin(a2 - 0.08) * rr2).toFixed(2)}`);
  }
  return (
    <g>
      <path d={`M${pts.join(' L')} Z`} fill={fill} {...thin} />
      <circle cx={x} cy={y} r={r * 0.35} fill={BRASS.dark} {...thin} />
    </g>
  );
}

/** 罗盘工坊：锯齿顶厂房 + 塔顶巨型罗盘盘面 + 齿轮与烟囱。 */
export function CompassWorks({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  const ticks: ReactNode[] = [];
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16;
    const r1 = i % 4 ? 9.4 : 8.6;
    ticks.push(<line key={i} x1={Math.cos(a) * r1} y1={Math.sin(a) * r1} x2={Math.cos(a) * 10} y2={Math.sin(a) * 10} stroke={INKL} strokeWidth={0.3} />);
  }
  return (
    <g>
      <Isle cx={48} top={62} w={33} depth={14} seed={seed} />
      {/* 烟囱与烟 */}
      <rect x={25} y={30} width={4} height={14} fill={STONE.dark} {...ln} />
      <rect x={24.4} y={29} width={5.2} height={1.6} fill={STONE.base} {...thin} />
      <Cloud x={32} y={26} s={0.7} o={0.55} />
      <Cloud x={42} y={19} s={0.9} o={0.4} />
      {/* 厂房 */}
      <Block x={20} y={44} w={38} h={18} d={4} />
      {[0, 1, 2].map((i) => {
        const x0 = 20 + i * 12.67;
        return (
          <g key={i}>
            <path d={`M${x0} 44 V36.6 L${x0 + 12.67} 44 Z`} fill={u('roof')} {...ln} />
            <path d={`M${x0} 44 V36.6 L${x0 + 1.6} 37.6 V44 Z`} fill={LIT} {...thin} />
          </g>
        );
      })}
      <path d="M58 44 l4 -2 l-12.67 -7.4 l-4 2 Z" fill={tone.roofSide} opacity={0.5} />
      {[23, 36, 49].map((x) => (
        <Win key={x} x={x} y={47.5} w={6} h={7} arch={false} mullion />
      ))}
      <Door x={27} y={62} w={5} h={5.4} />
      <Gear x={44} y={58} r={3.2} />
      <Gear x={49.2} y={59.4} r={2} teeth={6} fill={BRASS.dark} />
      {/* 罗盘塔 */}
      <Block x={62} y={36} w={11} h={26} d={3} />
      <Win x={66.2} y={41} w={2.6} h={4} />
      <Win x={66.2} y={50} w={2.6} h={4} />
      <path d="M64 36 L67.5 32.6 L71 36" fill="none" stroke={BRASS.dark} strokeWidth={0.8} />
      <Glow x={67.5} y={21} r={15} o={0.35} />
      <g transform="translate(67.5 21)">
        <circle r={11.2} fill={u('gold')} {...ln} />
        <circle r={10} fill={PARCH} {...thin} />
        {ticks}
        <path d="M0 -8.4 L1.5 -1.5 L8.4 0 L1.5 1.5 L0 8.4 L-1.5 1.5 L-8.4 0 L-1.5 -1.5 Z" fill={tone.roof} stroke={INKL} strokeWidth={0.25} />
        <path d="M0 -8.4 L1.5 -1.5 L0 0 Z M8.4 0 L1.5 1.5 L0 0 Z M0 8.4 L-1.5 1.5 L0 0 Z M-8.4 0 L-1.5 -1.5 L0 0 Z" fill={tone.roofSide} />
        <path d="M-4.2 -4.2 L4.2 4.2 M4.2 -4.2 L-4.2 4.2" stroke={tone.roofHi} strokeWidth={0.5} />
        <g transform="rotate(28)">
          <path d="M0 -9 L1.2 0 L-1.2 0 Z" fill="#d84a3a" stroke={INKL} strokeWidth={0.25} />
          <path d="M0 9 L1.2 0 L-1.2 0 Z" fill="#f4f6ff" stroke={INKL} strokeWidth={0.25} />
        </g>
        <circle r={1} fill={BRASS.base} {...thin} />
        <path d="M-9 -4 A10 10 0 0 1 -3 -9.4" fill="none" stroke="#fff" strokeWidth={0.6} opacity={0.7} />
      </g>
      <text x={67.5} y={13.6} textAnchor="middle" fontSize={2.2} fill={INKL} fontFamily="Georgia,serif">N</text>
    </g>
  );
}

/** 浮石学宫：神殿式学宫，周围漂浮着承载小亭与方尖塔的碎石，石阶悬空相连。 */
export function FloatstoneLyceum({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  const ring = (cx: number, cy: number, rx: number) => <ellipse cx={cx} cy={cy} rx={rx} ry={rx * 0.22} fill="none" stroke={tone.roofHi} strokeWidth={0.5} strokeDasharray="1.4 1.2" opacity={0.6} />;
  return (
    <g>
      {/* 左浮石：圆顶读书亭 */}
      {ring(15, 50, 7)}
      <Isle cx={15} top={41} w={8.5} depth={7} seed={seed + 3} crystal={false} />
      <Block x={11} y={33} w={7} h={8} d={2} />
      <Win x={13.2} y={35} w={2.2} h={3.4} />
      <Dome cx={14.5} y={33} r={4.4} ry={4} finial={false} />
      {/* 右浮石：方尖塔 */}
      {ring(84, 42, 8)}
      <Isle cx={84} top={33} w={9.5} depth={8} seed={seed + 5} />
      <Block x={81.5} y={19} w={5} h={14} d={2} />
      <Spire cx={84} y={19} w={6} h={7} finial={false} />
      <CoolGlow x={84} y={10} r={5} />
      <path d="M84 7.4 L85.4 10 L84 12.6 L82.6 10 Z" fill={tone.roofHi} {...thin} />
      {/* 悬空石阶 */}
      {[
        [68, 56],
        [72, 51],
        [75.6, 46],
        [78.6, 41],
      ].map(([x, y]) => (
        <g key={x}>
          <path d={`M${x - 2.4} ${y} H${x + 2.4} L${x + 1.4} ${y + 1.8} H${x - 1.6} Z`} fill={STONE.base} {...thin} />
          <ellipse cx={x} cy={y + 3} rx={1.6} ry={0.4} fill={tone.roofHi} opacity={0.35} />
        </g>
      ))}
      {/* 碎石 */}
      <path d="M26 54 l2 -1 l1.6 1.4 l-1.2 1.8 l-2 -0.4 Z" fill={STONE.dark} {...thin} />
      <path d="M64 16 l1.6 -0.8 l1.2 1.2 l-1 1.4 l-1.6 -0.4 Z" fill={STONE.dark} {...thin} />
      {/* 主岛与学宫 */}
      {ring(48, 76, 16)}
      <Isle cx={48} top={61} w={25} depth={13} seed={seed} />
      <Steps cx={48} y={61} w={34} n={2} step={1.2} inset={1.6} />
      <Block x={33} y={40} w={30} h={18.6} d={4} />
      <rect x={34.4} y={42} width={27.2} height={16.6} fill="#2c2a52" />
      {[0, 1, 2, 3].map((i) => (
        <Win key={i} x={37.4 + i * 6.4} y={46} w={2.6} h={7} />
      ))}
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 34 + i * 6.4;
        return (
          <g key={i}>
            <rect x={x} y={42} width={2.2} height={16.6} fill={u('wall')} {...thin} />
            <rect x={x + 1.4} y={42} width={0.8} height={16.6} fill={tone.side} opacity={0.6} />
          </g>
        );
      })}
      <rect x={32} y={40} width={32} height={2} fill={u('wall')} {...thin} />
      <GableEnd x={32} y={40} w={32} h={9} />
      <circle cx={48} cy={35.6} r={2.2} fill={tone.roof} {...thin} />
      <circle cx={48} cy={35.6} r={0.9} fill={LIT} />
      {/* 浮空晶石 */}
      {ring(48, 27.6, 6)}
      <CoolGlow x={48} y={21} r={10} o={0.9} />
      <path d="M44.6 21 L48 14.6 L51.6 20.4 L48 26.4 Z" fill={tone.roofHi} {...ln} />
      <path d="M48 14.6 L51.6 20.4 L48 26.4 Z" fill={tone.roof} opacity={0.7} />
      <path d="M45.4 20.8 L48 15.8" stroke="#fff" strokeWidth={0.5} opacity={0.8} />
    </g>
  );
}

/** 以太实验塔：细高塔身套发光环，塔顶线圈笼托着以太光球，电弧连向避雷杆。 */
export function AetherTower({ seed }: { seed: number }) {
  const { u, tone } = useArt();
  return (
    <g>
      <Isle cx={50} top={62} w={24} depth={13} seed={seed} />
      {/* 侧实验室 */}
      <Block x={57} y={49} w={14} h={13} d={3} />
      <HipRoof x={57} y={49} w={14} h={4.4} d={3} />
      {[59.6, 63.4, 67.2].map((x, i) => (
        <g key={x}>
          <rect x={x} y={51.6} width={2} height={7} rx={1} fill="#1c2050" {...thin} />
          <rect x={x + 0.3} y={51.6 + 2 + i} width={1.4} height={5 - i} rx={0.7} fill={tone.roofHi} />
        </g>
      ))}
      <line x1={69} y1={44.6} x2={69} y2={38} stroke={BRASS.base} strokeWidth={0.5} />
      <circle cx={69} cy={37.6} r={0.7} fill={BRASS.light} />
      {/* 底座 */}
      <Block x={41} y={44} w={16} h={18} d={3} />
      <Door x={46.8} y={62} w={4.4} h={6.4} lit />
      <Win x={43} y={47} w={2.2} h={3.6} />
      <Win x={52.8} y={47} w={2.2} h={3.6} />
      {/* 管道 */}
      <path d="M57 47 H60 V49" fill="none" stroke={BRASS.dark} strokeWidth={1.1} />
      <path d="M57 47 H60 V49" fill="none" stroke={BRASS.base} strokeWidth={0.5} />
      {/* 塔身 */}
      <path d="M43 44 L45.6 18 L54.4 18 L57 44 Z" fill={u('wall')} {...ln} />
      <path d="M51.6 18 L54.4 18 L57 44 L53.4 44 Z" fill={tone.side} opacity={0.85} />
      <path d="M43.6 43 L46.1 18.6" stroke={MOONRIM} strokeWidth={0.4} opacity={0.6} />
      {[24, 32, 39].map((y) => (
        <rect key={y} x={49} y={y - 2} width={2} height={3.4} rx={1} fill={LIT} {...thin} />
      ))}
      {/* 发光环 */}
      {[
        [36, 8.4],
        [27, 7.4],
      ].map(([y, rx]) => (
        <g key={y}>
          <ellipse cx={50} cy={y} rx={rx} ry={1.7} fill="none" stroke={tone.roofSide} strokeWidth={1.4} />
          <ellipse cx={50} cy={y} rx={rx} ry={1.7} fill="none" stroke={tone.roofHi} strokeWidth={0.6} />
          <CoolGlow x={50 - rx} y={y} r={2.2} o={0.8} />
        </g>
      ))}
      {/* 阳台与线圈笼 */}
      <rect x={43} y={16.6} width={14} height={1.6} fill={BRASS.base} {...thin} />
      <path d="M43.5 16.6 V14.6 M46 16.6 V14.6 M48.5 16.6 V14.6 M51.5 16.6 V14.6 M54 16.6 V14.6 M56.5 16.6 V14.6 M43.5 14.6 H56.5" stroke={BRASS.dark} strokeWidth={0.35} />
      <CoolGlow x={50} y={8.6} r={13} />
      <path d="M45 16.6 Q42.6 9 47 4 M55 16.6 Q57.4 9 53 4 M50 16.6 V14" fill="none" stroke={BRASS.base} strokeWidth={0.8} />
      <circle cx={50} cy={8.6} r={4.2} fill={tone.roofHi} {...thin} />
      <circle cx={49} cy={7.6} r={2} fill="#fff" opacity={0.9} />
      <path d="M45.2 11 Q50 13 54.8 11 M45 7 Q50 9 55 7" fill="none" stroke={BRASS.base} strokeWidth={0.4} />
      {/* 电弧 */}
      <path d="M54 9 L58 11 L61 9.6 L64 14 L66.6 13 L69 37.4" fill="none" stroke="#eef2ff" strokeWidth={0.5} strokeLinejoin="round" opacity={0.9} />
      <path d="M46 9.4 L41 8 L38 11 L33 9 L29 12" fill="none" stroke="#eef2ff" strokeWidth={0.45} strokeLinejoin="round" opacity={0.75} />
      <CoolGlow x={29} y={12} r={3} />
      <Sparkle x={22} y={26} r={1.4} o={0.7} />
      <Sparkle x={80} y={22} r={1.1} o={0.6} />
    </g>
  );
}

