// 动效舞台：在 FxLayer 根节点里用 Web Animations API 生成一次性精灵（只动 transform / opacity）。
// 需要 React 渲染的精灵（角色肖像、建筑卡面）走 reactSprites 外部 store，由 FxLayer 渲染。
import type { RoleId } from '../../engine/types';
import type { Box, Pt } from './anchors';

let root: HTMLElement | null = null;
const live = new Set<HTMLElement>();
/** 同时存在的命令式精灵上限，超出时丢弃装饰性粒子。 */
const MAX_LIVE = 90;

export function setFxRoot(el: HTMLElement | null) {
  root = el;
}
export function hasRoot() {
  return !!root;
}

/** 当前是否减少动效（由 director 在每批事件前写入）。 */
export const env = { reduced: false };

// ---------- 缓动 ----------

/** cubic-bezier 求值（x→y），用于把缓动烘焙进多关键帧路径。 */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dsx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    let t = x;
    for (let i = 0; i < 6; i++) {
      const d = dsx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= (sx(t) - x) / d;
    }
    return sy(Math.min(1, Math.max(0, t)));
  };
}
export const EASE = 'cubic-bezier(.2,.8,.2,1)';
const easeMain = bezier(0.2, 0.8, 0.2, 1);
const easeInOut = bezier(0.45, 0.05, 0.35, 1);

// ---------- 基础 ----------

export interface SpawnOpts {
  cls: string;
  html?: string;
  style?: Record<string, string>;
  frames: Keyframe[];
  dur: number;
  delay?: number;
  easing?: string;
  /** 装饰性粒子：超过上限时丢弃 */
  decor?: boolean;
}

export function spawn(o: SpawnOpts): HTMLElement | null {
  if (!root) return null;
  if (o.decor && live.size >= MAX_LIVE) return null;
  const el = document.createElement('div');
  el.className = `dpfx ${o.cls}`;
  if (o.html) el.innerHTML = o.html;
  if (o.style) for (const [k, v] of Object.entries(o.style)) el.style.setProperty(k, v);
  root.appendChild(el);
  live.add(el);
  let done = false;
  const kill = () => {
    if (done) return;
    done = true;
    live.delete(el);
    el.remove();
  };
  try {
    const a = el.animate(o.frames, { duration: Math.max(16, o.dur), delay: o.delay ?? 0, easing: o.easing ?? 'linear', fill: 'both' });
    a.finished.then(kill, kill);
  } catch {
    kill();
    return null;
  }
  setTimeout(kill, (o.delay ?? 0) + o.dur + 600);
  return el;
}

const tf = (x: number, y: number, s = 1, r = 0, extra = '') => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${s.toFixed(3)}) rotate(${r.toFixed(1)}deg)${extra}`;

export interface FlightOpts {
  lift?: number; // 抛物线高度（px，向上为正）
  side?: number; // 侧向偏移（px）
  s0?: number;
  s1?: number;
  sMid?: number;
  r0?: number;
  r1?: number;
  fadeIn?: boolean;
  fadeOut?: boolean;
  steps?: number;
  ease?: 'main' | 'inOut';
}

/** 二次贝塞尔抛物线关键帧，缓动烘焙进关键帧（每段线性）。 */
export function arcFrames(from: Pt, to: Pt, o: FlightOpts = {}): Keyframe[] {
  const n = o.steps ?? 14;
  const lift = o.lift ?? 60;
  const mx = (from.x + to.x) / 2 + (o.side ?? 0);
  const my = (from.y + to.y) / 2 - lift;
  const ease = o.ease === 'inOut' ? easeInOut : easeMain;
  const s0 = o.s0 ?? 1, s1 = o.s1 ?? 1, sMid = o.sMid ?? (s0 + s1) / 2;
  const r0 = o.r0 ?? 0, r1 = o.r1 ?? 0;
  const out: Keyframe[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = ease(t);
    const u = 1 - p;
    const x = u * u * from.x + 2 * u * p * mx + p * p * to.x;
    const y = u * u * from.y + 2 * u * p * my + p * p * to.y;
    // 尺寸：0→0.5 走向 sMid，0.5→1 走向 s1
    const s = p < 0.5 ? s0 + (sMid - s0) * (p / 0.5) : sMid + (s1 - sMid) * ((p - 0.5) / 0.5);
    const r = r0 + (r1 - r0) * p;
    let op = 1;
    if (o.fadeIn) op = Math.min(op, t / 0.12);
    if (o.fadeOut) op = Math.min(op, (1 - t) / 0.18);
    out.push({ offset: t, transform: tf(x, y, s, r), opacity: Math.max(0, Math.min(1, op)) });
  }
  return out;
}

/** 减少动效时的替代：在目标点原地淡入淡出。 */
export function fadeAt(cls: string, html: string | undefined, at: Pt, dur: number, delay = 0, style?: Record<string, string>) {
  return spawn({
    cls,
    html,
    style,
    dur,
    delay,
    frames: [
      { transform: tf(at.x, at.y), opacity: 0 },
      { transform: tf(at.x, at.y), opacity: 1, offset: 0.25 },
      { transform: tf(at.x, at.y), opacity: 1, offset: 0.7 },
      { transform: tf(at.x, at.y), opacity: 0 },
    ],
  });
}

// ---------- 素材 ----------

export const COIN_HTML = '<i></i>';
export const BACK_HTML = '<i></i>';
export const KEY_HTML =
  '<svg viewBox="0 0 48 24" width="44" height="22"><defs><linearGradient id="dpfxk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#e9b949"/><stop offset="1" stop-color="#8a6420"/></linearGradient></defs><circle cx="10" cy="12" r="8" fill="none" stroke="url(#dpfxk)" stroke-width="3.5"/><path d="M18 10.5h26v3h-3v5h-3v-5h-3v4h-3v-4H18z" fill="url(#dpfxk)"/></svg>';

// ---------- 复合效果 ----------

export function coinFlight(from: Pt, to: Pt, dur: number, delay: number, i: number) {
  const jitter = (Math.random() - 0.5) * 18;
  const f = { x: from.x + jitter, y: from.y + (Math.random() - 0.5) * 10 };
  if (env.reduced) return fadeAt('dpfx-coin', COIN_HTML, to, dur * 0.8, delay);
  return spawn({
    cls: 'dpfx-coin',
    html: COIN_HTML,
    dur,
    delay,
    frames: arcFrames(f, to, { lift: 50 + Math.random() * 40 + Math.abs(to.x - from.x) * 0.08, side: (i % 2 ? 1 : -1) * 12, s0: 0.7, sMid: 1.15, s1: 0.8, fadeIn: true, r0: 0, r1: 360 + Math.random() * 180, ease: 'inOut' }),
  });
}

export function cardBackFlight(from: Pt, to: Pt, dur: number, delay: number, o: FlightOpts = {}) {
  if (env.reduced) return fadeAt('dpfx-back', BACK_HTML, to, dur, delay);
  return spawn({
    cls: 'dpfx-back',
    html: BACK_HTML,
    dur,
    delay,
    frames: arcFrames(from, to, { lift: 40, s0: 0.9, sMid: 1.1, s1: 0.75, r0: -8, r1: 6, fadeIn: true, fadeOut: true, ...o }),
  });
}

/** 落地闪光：星形粒子放射。 */
export function sparkle(at: Pt, color: string, n: number, delay = 0, radius = 34, size = 1) {
  if (env.reduced) return;
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.6;
    const r = radius * (0.6 + Math.random() * 0.6);
    const dur = 380 + Math.random() * 260;
    spawn({
      cls: 'dpfx-spark',
      decor: true,
      style: { '--c': color },
      dur,
      delay: delay + Math.random() * 60,
      easing: EASE,
      frames: [
        { transform: tf(at.x, at.y, 0.4 * size), opacity: 1 },
        { transform: tf(at.x + Math.cos(a) * r, at.y + Math.sin(a) * r, 0.15 * size), opacity: 0 },
      ],
    });
  }
}

/** 扩散光圈。 */
export function ring(at: Pt, size: number, color: string, dur: number, delay = 0, width = 3) {
  const style = { '--c': color, width: `${size}px`, height: `${size}px`, '--w': `${width}px` };
  if (env.reduced) {
    return spawn({ cls: 'dpfx-ring', style, dur, delay, frames: [{ transform: tf(at.x, at.y, 1), opacity: 0 }, { transform: tf(at.x, at.y, 1), opacity: 0.8, offset: 0.3 }, { transform: tf(at.x, at.y, 1), opacity: 0 }] });
  }
  return spawn({
    cls: 'dpfx-ring',
    style,
    dur,
    delay,
    easing: EASE,
    frames: [
      { transform: tf(at.x, at.y, 0.25), opacity: 0.95 },
      { transform: tf(at.x, at.y, 1), opacity: 0 },
    ],
  });
}

/** 贴合锚点矩形的发光框（钟序位、席位）。 */
export function glowBox(b: Box, color: string, dur: number, delay = 0, pad = 6, round = '14px', peak = 1) {
  const w = b.w + pad * 2;
  const h = b.h + pad * 2;
  return spawn({
    cls: 'dpfx-glow',
    style: { '--c': color, width: `${w}px`, height: `${h}px`, 'border-radius': round },
    dur,
    delay,
    frames: env.reduced
      ? [{ transform: tf(b.x, b.y), opacity: 0 }, { transform: tf(b.x, b.y), opacity: peak, offset: 0.3 }, { transform: tf(b.x, b.y), opacity: 0 }]
      : [
          { transform: tf(b.x, b.y, 0.92), opacity: 0 },
          { transform: tf(b.x, b.y, 1.04), opacity: peak, offset: 0.25 },
          { transform: tf(b.x, b.y, 1), opacity: peak * 0.8, offset: 0.6 },
          { transform: tf(b.x, b.y, 1.02), opacity: 0 },
        ],
  });
}

/** 放射金光（旋转锥形渐变圆盘）。 */
export function rays(at: Pt, size: number, color: string, dur: number, delay = 0) {
  if (env.reduced) return;
  spawn({
    cls: 'dpfx-rays',
    decor: true,
    style: { '--c': color, width: `${size}px`, height: `${size}px` },
    dur,
    delay,
    easing: 'ease-out',
    frames: [
      { transform: tf(at.x, at.y, 0.3, 0), opacity: 0 },
      { transform: tf(at.x, at.y, 1, 25), opacity: 0.9, offset: 0.3 },
      { transform: tf(at.x, at.y, 1.15, 60), opacity: 0 },
    ],
  });
}

/** 尘土：两侧低矮烟团。 */
export function dust(at: Pt, width: number, delay = 0) {
  if (env.reduced) return;
  const n = 7;
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1;
    const dx = side * (width * 0.25 + Math.random() * width * 0.5);
    const dy = -6 - Math.random() * 16;
    const s = 0.6 + Math.random() * 0.7;
    spawn({
      cls: 'dpfx-dust',
      decor: true,
      dur: 600 + Math.random() * 300,
      delay: delay + Math.random() * 50,
      easing: EASE,
      frames: [
        { transform: tf(at.x + dx * 0.2, at.y, s * 0.4), opacity: 0.8 },
        { transform: tf(at.x + dx, at.y + dy, s * 1.3), opacity: 0 },
      ],
    });
  }
}

/** 紫雾扩散。 */
export function fogBloom(at: Pt, size: number, dur: number, delay = 0) {
  if (env.reduced) {
    spawn({ cls: 'dpfx-fog', style: { width: `${size * 2}px`, height: `${size * 2}px` }, dur, delay, frames: [{ transform: tf(at.x, at.y), opacity: 0 }, { transform: tf(at.x, at.y), opacity: 0.8, offset: 0.35 }, { transform: tf(at.x, at.y), opacity: 0 }] });
    return;
  }
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
    const r = size * (0.5 + Math.random() * 0.5);
    const s = 0.7 + Math.random() * 0.6;
    spawn({
      cls: 'dpfx-fog',
      decor: i > 3,
      style: { width: `${size}px`, height: `${size}px` },
      dur: dur * (0.8 + Math.random() * 0.3),
      delay: delay + i * 25,
      easing: EASE,
      frames: [
        { transform: tf(at.x, at.y, 0.3 * s, 0), opacity: 0 },
        { transform: tf(at.x + Math.cos(a) * r * 0.5, at.y + Math.sin(a) * r * 0.5, 1 * s, 40), opacity: 0.85, offset: 0.35 },
        { transform: tf(at.x + Math.cos(a) * r, at.y + Math.sin(a) * r, 1.5 * s, 90), opacity: 0 },
      ],
    });
  }
  spawn({
    cls: 'dpfx-fog dpfx-fog-core',
    style: { width: `${size * 1.4}px`, height: `${size * 1.4}px` },
    dur: dur * 1.2,
    delay,
    easing: EASE,
    frames: [
      { transform: tf(at.x, at.y, 0.3), opacity: 0 },
      { transform: tf(at.x, at.y, 1.1), opacity: 0.9, offset: 0.3 },
      { transform: tf(at.x, at.y, 1.6), opacity: 0 },
    ],
  });
}

/** 印记：印章砸下。 */
export function stampAt(at: Pt, dur: number, delay = 0, label = '印') {
  const html = `<b>${label}</b>`;
  if (env.reduced) return fadeAt('dpfx-stamp', html, at, dur, delay);
  return spawn({
    cls: 'dpfx-stamp',
    html,
    dur,
    delay,
    frames: [
      { transform: tf(at.x, at.y, 2.6, -24), opacity: 0 },
      { transform: tf(at.x, at.y, 0.9, -12), opacity: 1, offset: 0.16, easing: 'ease-out' },
      { transform: tf(at.x, at.y, 1.05, -12), opacity: 1, offset: 0.24 },
      { transform: tf(at.x, at.y, 1, -12), opacity: 1, offset: 0.75 },
      { transform: tf(at.x, at.y, 1, -12), opacity: 0 },
    ],
  });
}

/** 碎片：从 from 炸开后飞向 to。 */
export function shards(from: Pt, to: Pt, color: string, n: number, dur: number, delay = 0) {
  if (env.reduced) return;
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
    const burst = 30 + Math.random() * 40;
    const mid = { x: from.x + Math.cos(a) * burst, y: from.y + Math.sin(a) * burst };
    const shape = i % 3;
    spawn({
      cls: `dpfx-shard dpfx-shard-${shape}`,
      style: { '--c': color },
      dur,
      delay: delay + i * 20,
      frames: [
        { transform: tf(from.x, from.y, 1, 0), opacity: 1, offset: 0 },
        { transform: tf(mid.x, mid.y, 1.1, (Math.random() - 0.5) * 200), opacity: 1, offset: 0.28, easing: 'ease-in' },
        { transform: tf(to.x + (Math.random() - 0.5) * 16, to.y + (Math.random() - 0.5) * 16, 0.45, (Math.random() - 0.5) * 720), opacity: 0.1, offset: 1 },
      ],
    });
  }
}

/** 冲击闪光（红/金）。 */
export function impact(at: Pt, color: string, size: number, dur: number, delay = 0) {
  spawn({
    cls: 'dpfx-impact',
    style: { '--c': color, width: `${size}px`, height: `${size}px` },
    dur,
    delay,
    easing: EASE,
    frames: env.reduced
      ? [{ transform: tf(at.x, at.y), opacity: 0 }, { transform: tf(at.x, at.y), opacity: 0.8, offset: 0.2 }, { transform: tf(at.x, at.y), opacity: 0 }]
      : [
          { transform: tf(at.x, at.y, 0.2), opacity: 1 },
          { transform: tf(at.x, at.y, 1), opacity: 0.6, offset: 0.4 },
          { transform: tf(at.x, at.y, 1.3), opacity: 0 },
        ],
  });
}

// 飘字堆叠：同一锚点短时间内多条飘字向上错开
const floatStack = new Map<string, { t: number; n: number }>();

/** 数值飘字，放在锚点正下方，避免遮住名字与计数。 */
export function floatText(key: string, b: Box, text: string, tone: 'gain' | 'loss' | 'card' | 'info', dur: number, delay = 0) {
  const now = performance.now() + delay;
  const st = floatStack.get(key);
  const n = st && now - st.t < 700 ? st.n + 1 : 0;
  floatStack.set(key, { t: now, n });
  // 放在锚点正下方并轻微下沉：席位上方是名字与称号、右侧是手牌数，下方只有城区空槽。
  const x = b.left + b.w / 2;
  const below = b.bottom + 12 + n * 20;
  // 贴近屏幕底边（人类玩家的身份面板）时改放上方
  const y = below > window.innerHeight - 18 ? b.top - 12 - n * 20 : below;
  const html = `<span>${text}</span>`;
  const drift = env.reduced ? 0 : 10;
  spawn({
    cls: `dpfx-float dpfx-float-${tone}`,
    html,
    dur,
    delay,
    easing: 'linear',
    frames: [
      { transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${env.reduced ? 1 : 0.7})`, opacity: 0 },
      { transform: `translate(${x}px, ${y + drift * 0.3}px) translate(-50%, -50%) scale(${env.reduced ? 1 : 1.08})`, opacity: 1, offset: 0.15 },
      { transform: `translate(${x}px, ${y + drift * 0.7}px) translate(-50%, -50%) scale(1)`, opacity: 1, offset: 0.7 },
      { transform: `translate(${x}px, ${y + drift}px) translate(-50%, -50%) scale(1)`, opacity: 0 },
    ],
  });
}

/** 屏幕中央横幅。 */
export function banner(title: string, sub: string | null, tone: 'round' | 'role' | 'gold' | 'fog', dur: number, delay = 0, y = 0.38) {
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight * y;
  const html = `<div class="dpfx-banner-band"></div><div class="dpfx-banner-title">${title}</div>${sub ? `<div class="dpfx-banner-sub">${sub}</div>` : ''}`;
  return spawn({
    cls: `dpfx-banner dpfx-banner-${tone}`,
    html,
    dur,
    delay,
    frames: env.reduced
      ? [{ transform: tf(cx, cy), opacity: 0 }, { transform: tf(cx, cy), opacity: 1, offset: 0.15 }, { transform: tf(cx, cy), opacity: 1, offset: 0.8 }, { transform: tf(cx, cy), opacity: 0 }]
      : [
          { transform: tf(cx, cy, 1.25) + ' scaleY(0.4)', opacity: 0, filter: 'blur(6px)' },
          { transform: tf(cx, cy, 1) + ' scaleY(1)', opacity: 1, filter: 'blur(0px)', offset: 0.14, easing: EASE },
          { transform: tf(cx, cy, 1.02) + ' scaleY(1)', opacity: 1, filter: 'blur(0px)', offset: 0.8 },
          { transform: tf(cx, cy, 1.06) + ' scaleY(0.9)', opacity: 0, filter: 'blur(4px)' },
        ],
  });
}

/** 全屏光效（终局转场、轮次）。 */
export function vignette(color: string, dur: number, delay = 0) {
  return spawn({
    cls: 'dpfx-vignette',
    style: { '--c': color },
    dur,
    delay,
    frames: [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0.6, offset: 0.7 }, { opacity: 0 }],
  });
}

/** 终局光扫：一道金光横扫全屏。 */
export function sweep(dur: number, delay = 0) {
  if (env.reduced) return;
  const w = window.innerWidth;
  const h = window.innerHeight;
  spawn({
    cls: 'dpfx-sweep',
    style: { height: `${h * 1.6}px` },
    dur,
    delay,
    easing: 'cubic-bezier(.5,0,.3,1)',
    frames: [
      { transform: `translate(${-w * 0.3}px, ${-h * 0.3}px) rotate(18deg)`, opacity: 0 },
      { transform: `translate(${w * 0.3}px, ${-h * 0.3}px) rotate(18deg)`, opacity: 1, offset: 0.4 },
      { transform: `translate(${w * 1.2}px, ${-h * 0.3}px) rotate(18deg)`, opacity: 0 },
    ],
  });
}

// ---------- React 精灵（需要 SVG 美术组件） ----------

export type ReactSprite =
  | { id: number; kind: 'role'; role: RoleId; silenced: boolean; caption?: string; play: (el: HTMLElement) => Animation[] }
  | { id: number; kind: 'building'; defId: string; play: (el: HTMLElement) => Animation[] }
  | { id: number; kind: 'roleMini'; role: RoleId; play: (el: HTMLElement) => Animation[] };

let reactSprites: ReactSprite[] = [];
const listeners = new Set<() => void>();
let rsId = 1;

type DistOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
export type NewReactSprite = DistOmit<ReactSprite, 'id'>;

export function addReactSprite(s: NewReactSprite): number {
  if (!root) return 0;
  const id = rsId++;
  reactSprites = [...reactSprites, { ...s, id } as ReactSprite].slice(-16);
  listeners.forEach((l) => l());
  return id;
}
export function removeReactSprite(id: number) {
  const next = reactSprites.filter((s) => s.id !== id);
  if (next.length === reactSprites.length) return;
  reactSprites = next;
  listeners.forEach((l) => l());
}
export function clearAll() {
  reactSprites = [];
  listeners.forEach((l) => l());
  live.forEach((n) => n.remove());
  live.clear();
}
export const reactSpriteStore = {
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  get: () => reactSprites,
};

/** 给 React 精灵元素播放关键帧的便捷函数。 */
export function animateEl(el: HTMLElement, frames: Keyframe[], dur: number, delay = 0, easing = 'linear'): Animation {
  return el.animate(frames, { duration: Math.max(16, dur), delay, easing, fill: 'both' });
}
export { tf };
