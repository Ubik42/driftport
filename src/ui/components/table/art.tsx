// 桌面美术桥接：优先使用 src/art 新增的组件（TableTop、AstrolabeDial、BankPile、DeckPile、CoinStack、CrownKey、SealIcon），
// 这些组件尚未导出时使用本文件内的兜底实现。导出出现后自动切换，无需改调用方。
import type { ComponentType, CSSProperties } from 'react';
import type { RoleId } from '../../../engine/types';
import * as Art from '../../../art';
import { getBuildingDef } from '../../adapters/engine';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyComp = ComponentType<any>;
const lib = Art as unknown as Record<string, AnyComp | undefined>;
const pick = (name: string): AnyComp | undefined => lib[name];
const A_AstrolabeDial = pick('AstrolabeDial');
const A_BankPile = pick('BankPile');
const A_CrownKey = pick('CrownKey');
const A_DeckPile = pick('DeckPile');
const A_SealIcon = pick('SealIcon');
const A_TableTop = pick('TableTop');
const RP = Art.RolePortrait as AnyComp;
const NP = Art.NpcPortrait as AnyComp;

/* ---------------- 角色徽章与角色卡 ---------------- */

export function RoleBadge({ role, silenced, title }: { role: RoleId; silenced?: boolean; title?: string }) {
  return <RP role={role} silenced={silenced} variant="badge" size="100%" title={title} />;
}

/** 大号角色卡画面：RolePortrait variant='card'；旧版只有圆形肖像，由外层 CSS 补卡框。 */
export function RoleCardArt({ role, silenced, width = 172 }: { role: RoleId; silenced?: boolean; width?: number }) {
  return <RP role={role} silenced={silenced} variant="card" size={width} />;
}

export function NpcFace({ id, speaking, mood }: { id: string; speaking?: boolean; mood?: string }) {
  return <NP id={id} speaking={speaking} mood={mood ?? 'neutral'} size="100%" />;
}

/** 建筑插画（viewBox 5:4）。size 为数字时 ≤72 会自动收紧取景，适合城区缩略图。 */
export function BuildingPicture({ defId, size }: { defId: string; size?: number }) {
  let suit: ReturnType<typeof getBuildingDef>['suit'] = 'trade';
  try { suit = getBuildingDef(defId).suit; } catch { /* 未知 defId 按商埠绘制 */ }
  return <Art.BuildingArt defId={defId} suit={suit} size={size ?? '100%'} />;
}

/* ---------------- 议会桌 ---------------- */

function FallbackTableTop({ style, className }: { style?: CSSProperties; className?: string }) {
  return (
    <svg className={className} style={style} viewBox="0 0 1000 560" preserveAspectRatio="none" aria-hidden>
      <defs>
        <radialGradient id="tt-felt" cx="50%" cy="46%" r="62%">
          <stop offset="0" stopColor="#1f3a52" />
          <stop offset="0.55" stopColor="#152a40" />
          <stop offset="1" stopColor="#0c1a2c" />
        </radialGradient>
        <linearGradient id="tt-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6b4229" />
          <stop offset="0.45" stopColor="#3a2418" />
          <stop offset="1" stopColor="#24150d" />
        </linearGradient>
        <linearGradient id="tt-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2d28a" />
          <stop offset="0.5" stopColor="#c99a4b" />
          <stop offset="1" stopColor="#7d5a22" />
        </linearGradient>
        <filter id="tt-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.18" numOctaves="3" seed="7" />
          <feColorMatrix values="0 0 0 0 0.12  0 0 0 0 0.07  0 0 0 0 0.03  0 0 0 0.55 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <filter id="tt-shadow" x="-10%" y="-10%" width="120%" height="140%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <pattern id="tt-lines" width="40" height="40" patternUnits="userSpaceOnUse">
          <circle cx="20" cy="20" r="0.9" fill="#c99a4b" opacity="0.22" />
        </pattern>
      </defs>
      <ellipse cx="500" cy="300" rx="492" ry="258" fill="#000" opacity="0.55" filter="url(#tt-shadow)" />
      {/* 桌沿木 */}
      <ellipse cx="500" cy="284" rx="494" ry="270" fill="#1a0f08" />
      <ellipse cx="500" cy="280" rx="494" ry="268" fill="url(#tt-wood)" />
      <ellipse cx="500" cy="280" rx="494" ry="268" fill="url(#tt-wood)" filter="url(#tt-grain)" />
      <ellipse cx="500" cy="280" rx="492" ry="266" fill="none" stroke="#8a5a36" strokeWidth="1.5" opacity="0.7" />
      {/* 黄铜嵌边 */}
      <ellipse cx="500" cy="280" rx="452" ry="232" fill="none" stroke="url(#tt-brass)" strokeWidth="5" />
      <ellipse cx="500" cy="280" rx="446" ry="227" fill="url(#tt-felt)" />
      <ellipse cx="500" cy="280" rx="446" ry="227" fill="url(#tt-lines)" />
      <ellipse cx="500" cy="280" rx="430" ry="214" fill="none" stroke="#c99a4b" strokeWidth="1" opacity="0.35" strokeDasharray="2 6" />
      {/* 顶部高光 */}
      <ellipse cx="500" cy="120" rx="360" ry="60" fill="#fff" opacity="0.035" />
    </svg>
  );
}

export function TableTopArt(props: { style?: CSSProperties; className?: string; width: number; height: number }) {
  if (A_TableTop) return <A_TableTop width={props.width} height={props.height} className={props.className} style={props.style} />;
  return <FallbackTableTop style={props.style} className={props.className} />;
}

/* ---------------- 星盘钟序盘 ---------------- */

function FallbackDial({ className }: { className?: string }) {
  const ticks = Array.from({ length: 64 }, (_, i) => i);
  return (
    <svg className={className} viewBox="0 0 400 400" aria-hidden>
      <defs>
        <radialGradient id="ad-face" cx="50%" cy="45%" r="55%">
          <stop offset="0" stopColor="#1d2b55" />
          <stop offset="0.7" stopColor="#111a3a" />
          <stop offset="1" stopColor="#0a1024" />
        </radialGradient>
        <linearGradient id="ad-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6dc98" />
          <stop offset="0.45" stopColor="#c99a4b" />
          <stop offset="1" stopColor="#6e4c1a" />
        </linearGradient>
        <filter id="ad-sh" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <circle cx="200" cy="210" r="196" fill="#000" opacity="0.5" filter="url(#ad-sh)" />
      <circle cx="200" cy="200" r="196" fill="url(#ad-brass)" />
      <circle cx="200" cy="200" r="186" fill="#2a1d12" />
      <circle cx="200" cy="200" r="183" fill="url(#ad-face)" />
      {ticks.map((i) => {
        const a = (i / 64) * Math.PI * 2;
        const long = i % 8 === 0;
        const r1 = long ? 166 : 174;
        return <line key={i} x1={200 + Math.cos(a) * r1} y1={200 + Math.sin(a) * r1} x2={200 + Math.cos(a) * 181} y2={200 + Math.sin(a) * 181} stroke="#c99a4b" strokeWidth={long ? 2 : 0.8} opacity={long ? 0.9 : 0.5} />;
      })}
      <circle cx="200" cy="200" r="162" fill="none" stroke="#c99a4b" strokeWidth="1" opacity="0.5" />
      <circle cx="200" cy="200" r="96" fill="none" stroke="#c99a4b" strokeWidth="1" opacity="0.35" strokeDasharray="3 5" />
      {/* 星图连线 */}
      <g stroke="#b9c4e6" strokeWidth="0.6" opacity="0.25" fill="none">
        <path d="M120 120 L160 90 L210 110 L250 80" />
        <path d="M270 280 L300 240 L280 200" />
        <path d="M110 270 L140 300 L130 330" />
      </g>
      <g fill="#efe2c4" opacity="0.5">
        <circle cx="120" cy="120" r="1.4" />
        <circle cx="160" cy="90" r="1.1" />
        <circle cx="210" cy="110" r="1.6" />
        <circle cx="250" cy="80" r="1.1" />
        <circle cx="300" cy="240" r="1.4" />
        <circle cx="140" cy="300" r="1.2" />
      </g>
      <circle cx="200" cy="200" r="64" fill="url(#ad-brass)" opacity="0.9" />
      <circle cx="200" cy="200" r="58" fill="#0e1530" />
      <circle cx="200" cy="200" r="58" fill="none" stroke="#f2d28a" strokeWidth="0.8" opacity="0.6" />
    </svg>
  );
}

/** 有新版 AstrolabeDial 时由它绘制指针，返回 true；兜底版本由调用方自绘指针。 */
export const DIAL_HAS_POINTER = !!A_AstrolabeDial;

export function DialArt({ className, current, size }: { className?: string; current?: number; size: number }) {
  if (A_AstrolabeDial) return <A_AstrolabeDial className={className} size={size} showPointer={!!current} pointerAngle={current ? (current - 1) * 45 : 0} activeSlot={current ? current - 1 : undefined} numerals={false} />;
  return <FallbackDial className={className} />;
}

/* ---------------- 银行、牌堆、钥匙、印记 ---------------- */

function FallbackBank() {
  const stacks = [
    { x: 30, y: 58, n: 6 },
    { x: 58, y: 66, n: 9 },
    { x: 86, y: 56, n: 5 },
    { x: 46, y: 80, n: 3 },
    { x: 76, y: 84, n: 4 },
  ];
  return (
    <svg viewBox="0 0 120 100" width="100%" height="100%" aria-hidden>
      <defs>
        <linearGradient id="bk-c" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8c6a29" />
          <stop offset="0.5" stopColor="#f2d28a" />
          <stop offset="1" stopColor="#8c6a29" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="88" rx="56" ry="10" fill="#000" opacity="0.35" />
      {stacks.map((s, k) => (
        <g key={k}>
          {Array.from({ length: s.n }).map((_, i) => (
            <g key={i} transform={`translate(${s.x} ${s.y - i * 4})`}>
              <ellipse rx="13" ry="5" cy="2" fill="#6e4c1a" />
              <rect x="-13" y="-1" width="26" height="3" fill="url(#bk-c)" />
              <ellipse rx="13" ry="5" cy="-1" fill="#e9b949" stroke="#8c6a29" strokeWidth="0.6" />
            </g>
          ))}
          <ellipse cx={s.x} cy={s.y - s.n * 4 + 3} rx="8" ry="2.6" fill="none" stroke="#fff3c8" strokeWidth="0.6" opacity="0.7" />
        </g>
      ))}
    </svg>
  );
}

export function BankArt({ size = 128 }: { size?: number }) {
  if (A_BankPile) return <A_BankPile size={size} />;
  return <FallbackBank />;
}

export function DeckArt({ count }: { count: number }) {
  if (A_DeckPile) return <A_DeckPile count={count} width={76} />;
  const layers = Math.max(1, Math.min(6, Math.ceil(count / 10)));
  return (
    <div className="dt-deckstack">
      {Array.from({ length: layers }).map((_, i) => (
        <div key={i} className="dt-deckcard" style={{ transform: `translate(${-i * 1.5}px, ${-i * 2.2}px)` }}>
          <Art.CardBack width={76} />
        </div>
      ))}
    </div>
  );
}

export function CoinArt({ size = 28 }: { size?: number | string }) {
  return <Art.GoldIcon size={size} />;
}

export function KeyArt() {
  if (A_CrownKey) return <A_CrownKey size="100%" />;
  return <Art.KeyIcon size="100%" />;
}

export function SealArt() {
  if (A_SealIcon) return <A_SealIcon size="100%" />;
  return (
    <svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden>
      <path d="M16 2 C20 3 22 1 25 4 C28 7 27 9 29 12 C31 16 28 18 29 22 C29 26 25 26 22 29 C19 31 17 29 13 30 C9 30 8 27 5 25 C2 22 4 19 2 15 C1 11 4 9 5 6 C8 3 11 4 16 2 Z" fill="#a3221c" stroke="#5e100c" strokeWidth="1" />
      <circle cx="16" cy="16" r="9" fill="none" stroke="#f0b0a0" strokeWidth="1" opacity="0.7" />
      <text x="16" y="21" textAnchor="middle" fontSize="13" fontWeight="700" fill="#ffe3d6" fontFamily="serif">
        掮
      </text>
    </svg>
  );
}

export function FogArt() {
  return <Art.FogIcon size="100%" />;
}

export function CardIconArt({ size = 22 }: { size?: number | string }) {
  return <Art.CardIcon size={size} />;
}

export function SuitBadge({ suit }: { suit: Parameters<typeof Art.SuitIcon>[0]['suit'] }) {
  return <Art.SuitIcon suit={suit} size="100%" />;
}

export const CardFrameArt = Art.CardFrame;
export const CardBackArt = Art.CardBack;
