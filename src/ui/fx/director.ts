// 动效编排：把 applyAction 产出的事件批次排成时间线。
// - 批次之间排队：新批次在上一批的"主节拍"结束后开始；装饰性尾巴可与下一批重叠。
// - 时长按 store.speed 缩放；积压过多时自动压缩。
// - fxBusyMs() 供 AI 步进等待，让 AI 节奏与动画对齐。
import type { GameEvent, GameState, PlayerId, RoleId } from '../../engine/types';
import { audio, panForX, type SoundName } from '../../audio';
import { getBuildingDef, getPending, ROLE_BY_ID } from '../adapters/engine';
import { SUIT_COLOR } from '../labels';
import {
  anchor,
  bankBox,
  cardBox,
  cityBox,
  clockBox,
  deckBox,
  discardBox,
  goldBox,
  handBox,
  screenCenter,
  seatBox,
  type Box,
  type Pt,
} from './anchors';
import {
  addReactSprite,
  animateEl,
  banner,
  cardBackFlight,
  clearAll,
  coinFlight,
  dust,
  EASE,
  env,
  fadeAt,
  floatText,
  fogBloom,
  glowBox,
  hasRoot,
  impact,
  KEY_HTML,
  arcFrames,
  rays,
  ring,
  shards,
  sparkle,
  spawn,
  stampAt,
  sweep,
  tf,
  vignette,
} from './stage';

export interface FxBatchInput {
  events: GameEvent[];
  prev: GameState;
  next: GameState;
  me: PlayerId | null;
  speed: number;
  /** 人类自己的操作：不排在 AI 动画之后，立即反馈 */
  immediate?: boolean;
}

const GOLD = '#f2d28a';
const GOLD_DEEP = '#e9b949';
const DANGER = '#e2553f';
const FOG = '#a58be0';

let cursor = 0; // performance.now()：队列空闲时刻
let gen = 0; // 对局代数：重开/退出时作废已排程的回调
const timers = new Set<ReturnType<typeof setTimeout>>();
/** 各玩家"抽到候选区、尚待保留"的张数（drew 与 kept 分属不同批次） */
const pendingDraw = new Map<PlayerId, number>();

/** 当前排队中的动画还需要多少毫秒（AI 步进据此等待）。 */
export function fxBusyMs(): number {
  return Math.max(0, cursor - performance.now());
}

/** 清空所有排程与精灵（新对局、退出）。 */
export function resetFx() {
  gen++;
  timers.forEach(clearTimeout);
  timers.clear();
  cursor = 0;
  pendingDraw.clear();
  clearAll();
}

/** 系统 prefers-reduced-motion，或设置里的"减少动效"（prefs 在 <html data-reduce-motion> 上标记）。 */
export function isReducedMotion(): boolean {
  try {
    return document.documentElement.dataset.reduceMotion === 'true' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function suitColor(defId: string): string {
  try {
    return SUIT_COLOR[getBuildingDef(defId).suit];
  } catch {
    return GOLD_DEEP;
  }
}
function isBig(defId: string, cost: number): boolean {
  try {
    const d = getBuildingDef(defId);
    return d.suit === 'marvel' || d.cost >= 5 || cost >= 5;
  } catch {
    return cost >= 5;
  }
}
function roleName(r: RoleId) {
  return ROLE_BY_ID[r]?.name ?? r;
}
function esc(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
}

/** 进入批次时同步捕获即将消失的元素位置（React 尚未重渲染）。 */
function capture(events: GameEvent[]) {
  const snap = new Map<string, Box>();
  for (const e of events) {
    if (e.type === 'built' || e.type === 'seized') {
      const b = cardBox(e.card.uid);
      if (b) snap.set(`uid:${e.card.uid}`, b);
    }
    if (e.type === 'keyTaken') {
      const b = anchor('key');
      if (b) snap.set('key', b);
    }
  }
  return snap;
}

interface Ctx {
  /** 相对批次开始时刻排程 */
  at: (ms: number, fn: () => void) => void;
  /** 相对当前时刻排程（回调内部嵌套用） */
  after: (ms: number, fn: () => void) => void;
  k: number;
  s: GameState;
  prev: GameState;
  me: PlayerId | null;
  snap: Map<string, Box>;
  name: (p: PlayerId) => string;
  sfx: (n: SoundName, x?: number, vol?: number) => void;
}

export function enqueueFx(input: FxBatchInput) {
  const { events, prev, next, me } = input;
  if (!events.length) return;
  env.reduced = isReducedMotion();
  const now = performance.now();
  let start = Math.max(now, cursor);
  let k = Math.min(1.5, Math.max(0.3, Math.pow(input.speed || 1, -0.7)));
  const lag = start - now;
  if (lag > 2500) k *= 0.55;
  if (lag > 5000) start = now + 200; // 积压严重：与队列并行播放，避免越拖越久
  if (input.immediate) start = Math.min(start, now + 60);
  const g = gen;
  const snap = capture(events);
  const schedule = (delay: number, fn: () => void) => {
    const t = setTimeout(() => {
      timers.delete(t);
      if (g !== gen) return;
      try {
        fn();
      } catch (e) {
        console.warn('[fx] 播放失败', e);
      }
    }, Math.max(0, delay));
    timers.add(t);
  };
  const ctx: Ctx = {
    at: (ms, fn) => schedule(start - performance.now() + ms, fn),
    after: schedule,
    k,
    s: next,
    prev,
    me,
    snap,
    name: (p) => (p === me ? '你' : (next.players[p]?.name ?? `玩家${p + 1}`)),
    sfx: (n, x, vol) => audio.play(n, { pan: x == null ? 0 : panForX(x), volume: vol }),
  };

  let beat = 0; // 批次内顺序游标（ms，已缩放）
  for (const e of events) {
    const adv = play(e, beat, ctx);
    beat += adv * k;
  }

  // 轮到人类：提示音 + 席位脉冲
  const pendPrev = safePending(prev);
  const pendNext = safePending(next);
  if (me != null && pendNext && pendNext.player === me && (!pendPrev || pendPrev.player !== me || pendPrev.phase !== pendNext.phase) && next.phase !== 'gameOver') {
    ctx.at(beat, () => {
      ctx.sfx('turnAlert');
      const b = anchor(`hand-${me}`, `seat-${me}`);
      if (b) glowBox(b, GOLD, 1400 * Math.max(k, 0.7), 0, 8, '16px', 0.9);
    });
  }

  cursor = Math.max(cursor, start + beat);
}

function safePending(s: GameState) {
  try {
    return getPending(s);
  } catch {
    return null;
  }
}

// ---------- 单个事件 → 时间线 ----------
// 返回该事件占用的主节拍长度（未缩放 ms）。

function play(e: GameEvent, t0: number, c: Ctx): number {
  const k = c.k;
  const T = (ms: number) => t0 + ms * k;
  const D = (ms: number) => Math.max(120, ms * k);
  switch (e.type) {
    case 'roundStart':
      return roundStart(e, t0, c);

    case 'rolePickedPublic':
      c.at(T(0), () => {
        const from = anchor('bank') ?? screenCenter();
        const to = seatBox(e.player);
        if (!to || !hasRoot()) return;
        c.sfx('cardSlide', to.x, 0.7);
        cardBackFlight(from, to, D(480), 0, { lift: 30, s1: 0.6 });
      });
      return 220;

    case 'rolePicked':
      return 0;

    case 'roleCalled':
      if (e.player == null) {
        c.at(T(0), () => {
          const b = clockBox(e.role);
          c.sfx('tick', b?.x, 0.7);
          if (b) glowBox(b, '#1a1f36', D(520), 0, 4, '50%', 0.75);
        });
        return 280;
      }
      return reveal(e.role, e.player, t0, c);

    case 'silenced':
      c.at(T(0), () => {
        const b = clockBox(e.target) ?? anchor('bank') ?? screenCenter();
        c.sfx('fog', b.x);
        fogBloom(b, Math.max(70, b.w * 1.4), D(1300));
        ring(b, Math.max(90, b.w * 2.2), FOG, D(900), 0, 4);
      });
      return 900;

    case 'brokerMarked':
      c.at(T(0), () => {
        const b = clockBox(e.target);
        if (!b) return;
        c.sfx('stamp', b.x);
        stampAt(b, D(1300));
        ring(b, Math.max(60, b.w * 1.6), GOLD_DEEP, D(500), D(160), 3);
      });
      return 700;

    case 'brokerPaid': {
      const role = c.prev.brokerTarget;
      c.at(T(0), () => {
        if (role) {
          const b = clockBox(role);
          if (b) {
            c.sfx('stamp', b.x, 0.8);
            stampAt(b, D(1100));
          }
        }
        const from = goldBox(e.from);
        const to = goldBox(e.to);
        if (from) floatText(`g${e.from}`, from, `−${e.amount} 金`, 'loss', D(1300));
        if (!from || !to || e.amount <= 0) return;
        coins(from, to, e.amount, c, D(200));
        floatText(`g${e.to}`, to, `+${e.amount} 金`, 'gain', D(1300), D(560));
      });
      return 900;
    }

    case 'gold': {
      const n = Math.abs(e.amount);
      c.at(T(0), () => {
        const g = goldBox(e.player);
        const bank = bankBox() ?? screenCenter();
        if (!g) return;
        if (e.amount > 0) {
          coins(bank, g, n, c, 0);
          floatText(`g${e.player}`, g, `+${n} 金`, 'gain', D(1300), D(380));
        } else {
          coins(g, bank, n, c, 0);
          floatText(`g${e.player}`, g, `−${n} 金`, 'loss', D(1300));
        }
      });
      return 260 + Math.min(n, 6) * 70;
    }

    case 'drew': {
      if (e.count <= 0) return 0;
      const toCandidates = e.reason === 'basic' || e.reason === 'cartographer';
      if (toCandidates) pendingDraw.set(e.player, (pendingDraw.get(e.player) ?? 0) + e.count);
      c.at(T(0), () => {
        const from = (e.reason === 'mirror_garden' ? discardBox() : deckBox()) ?? screenCenter();
        const to = handBox(e.player);
        if (!to) return;
        const n = Math.min(e.count, 5);
        for (let i = 0; i < n; i++) {
          const d = i * 95 * k;
          cardBackFlight(from, { x: to.x + (i - (n - 1) / 2) * 10, y: to.y }, D(520), d, { lift: 50 + i * 6 });
          c.after(d + D(60), () => c.sfx('cardSlide', to.x, 0.8));
        }
        if (!toCandidates) floatText(`h${e.player}`, to, `+${e.count} 张`, 'card', D(1300), D(450));
      });
      return 300 + Math.min(e.count, 5) * 95;
    }

    case 'kept': {
      const drawn = pendingDraw.get(e.player) ?? 0;
      pendingDraw.delete(e.player);
      const tossed = Math.max(0, drawn - e.count);
      c.at(T(0), () => {
        const h = handBox(e.player);
        if (!h) return;
        if (e.count > 0) floatText(`h${e.player}`, h, `+${e.count} 张`, 'card', D(1300));
        const to = discardBox();
        if (!to || tossed <= 0) return;
        for (let i = 0; i < Math.min(tossed, 4); i++) {
          cardBackFlight(h, to, D(480), i * 90 * k, { lift: 34, s0: 0.8, s1: 0.7, r1: 18 });
        }
        c.sfx('cardSlide', h.x, 0.6);
      });
      return 260;
    }

    case 'built':
      return built(e, t0, c);

    case 'seized':
      return seized(e, t0, c);

    case 'swapped':
      c.at(T(0), () => {
        const a = handBox(e.a);
        const b = handBox(e.b);
        if (!a || !b) return;
        c.sfx('cardSlide', a.x);
        c.sfx('cardSlide', b.x, 0.8);
        const dur = D(720);
        cardBackFlight(a, b, dur, 0, { lift: 90, side: 30, r1: 20 });
        cardBackFlight(b, a, dur, 40 * k, { lift: -70, side: -30, r1: -20 });
        c.at(T(0) + dur, () => {
          sparkle(a, '#bcd4ff', 5, 0, 22);
          sparkle(b, '#bcd4ff', 5, 0, 22);
        });
      });
      return 800;

    case 'keyTaken':
      c.at(T(0), () => {
        const to = seatBox(e.player);
        const from = c.snap.get('key') ?? anchor('key') ?? bankBox() ?? screenCenter();
        if (!to) return;
        const dur = D(800);
        c.sfx('key', to.x);
        if (env.reduced) fadeAt('dpfx-key', KEY_HTML, to, dur);
        else
          spawn({
            cls: 'dpfx-key',
            html: KEY_HTML,
            dur,
            frames: arcFrames(from, to, { lift: 80, s0: 1, sMid: 1.6, s1: 0.9, r0: -20, r1: 340, fadeIn: true, fadeOut: true }),
          });
        c.at(T(0) + dur * 0.9, () => {
          sparkle(to, GOLD, 8, 0, 30);
          ring(to, 70, GOLD, D(520));
        });
      });
      return 650;

    case 'cityComplete':
      return cityComplete(e, t0, c);

    case 'turnEnd':
      return 0;

    case 'gameOver':
      c.at(T(0), () => {
        c.sfx('finale');
        vignette(GOLD_DEEP, D(2400));
        sweep(D(1600), D(200));
        banner('潮落 · 议会散场', '清点城区…', 'gold', D(1900), D(150), 0.42);
      });
      return 1200;
  }
  return 0;
}

/** 多枚金币错开飞行，落地闪光与叮当。 */
function coins(from: Pt, to: Box, amount: number, c: Ctx, delay: number) {
  const n = Math.min(Math.max(1, amount), 6);
  const k = c.k;
  const dur = Math.max(260, 560 * k);
  for (let i = 0; i < n; i++) {
    const d = delay + i * 75 * k;
    coinFlight(from, to, dur, d, i);
    const land = d + dur * 0.97;
    c.after(land, () => {
      c.sfx('coin', to.x, 0.55 + Math.random() * 0.35);
      sparkle(to, GOLD, 4, 0, 22, 0.8);
    });
  }
  if (!env.reduced) ring(to, 54, GOLD, Math.max(240, 460 * k), delay + dur);
}

function roundStart(e: Extract<GameEvent, { type: 'roundStart' }>, t0: number, c: Ctx): number {
  const k = c.k;
  const D = (ms: number) => Math.max(160, ms * k);
  c.at(t0, () => {
    c.sfx('round');
    banner(`第 ${e.round} 轮`, `潮汐钥匙在 ${esc(c.name(e.keyHolder))} 手中`, 'round', D(1700), 0, 0.34);
    const kb = anchor('key') ?? seatBox(e.keyHolder);
    if (kb) glowBox(kb, GOLD, D(1100), D(300), 6, '50%');
  });
  // 面朝上移除的角色：中央一排翻开展示
  const n = e.faceUpRemoved.length;
  e.faceUpRemoved.forEach((role, i) => {
    c.at(t0 + (420 + i * 160) * k, () => {
      c.sfx('cardFlip', undefined, 0.8);
      const cx = window.innerWidth / 2 + (i - (n - 1) / 2) * 96;
      const cy = window.innerHeight * 0.34 + 96;
      const hold = D(1500 - i * 160);
      addReactSprite({
        kind: 'roleMini',
        role,
        play: (el) => [
          animateEl(
            el,
            env.reduced
              ? [{ transform: tf(cx, cy), opacity: 0 }, { transform: tf(cx, cy), opacity: 1, offset: 0.2 }, { transform: tf(cx, cy), opacity: 1, offset: 0.8 }, { transform: tf(cx, cy), opacity: 0 }]
              : [
                  { transform: tf(cx, cy + 20, 0.8, 0, ' perspective(600px) rotateY(180deg)'), opacity: 0 },
                  { transform: tf(cx, cy, 1, 0, ' perspective(600px) rotateY(0deg)'), opacity: 1, offset: 0.25, easing: EASE },
                  { transform: tf(cx, cy, 1, 0, ' perspective(600px) rotateY(0deg)'), opacity: 1, offset: 0.8 },
                  { transform: tf(cx, cy - 16, 0.9, 0, ' perspective(600px) rotateY(0deg)'), opacity: 0 },
                ],
            hold,
          ),
        ],
      });
    });
  });
  return 900 + n * 160;
}

function reveal(role: RoleId, player: PlayerId, t0: number, c: Ctx): number {
  const k = c.k;
  const D = (ms: number) => Math.max(140, ms * k);
  const silenced = c.s.silencedRole === role;
  const info = ROLE_BY_ID[role];
  c.at(t0, () => {
    const clock = clockBox(role);
    if (clock) {
      glowBox(clock, GOLD, D(1500), 0, 6, '50%');
      ring(clock, Math.max(70, clock.w * 1.8), GOLD, D(700));
    }
    c.sfx('chime', clock?.x);
    c.sfx('cardFlip', undefined, 0.9);
    const center = { x: window.innerWidth / 2, y: window.innerHeight * 0.45 };
    const seat = seatBox(player);
    const total = D(1750);
    const P = 'perspective(900px)';
    addReactSprite({
      kind: 'role',
      role,
      silenced,
      caption: `${info?.order ?? ''} · ${roleName(role)}`,
      play: (el) => {
        if (env.reduced || !seat) {
          return [
            animateEl(
              el,
              [
                { transform: tf(center.x, center.y), opacity: 0 },
                { transform: tf(center.x, center.y), opacity: 1, offset: 0.15 },
                { transform: tf(center.x, center.y), opacity: 1, offset: 0.7 },
                { transform: tf(center.x, center.y), opacity: 0 },
              ],
              total,
            ),
          ];
        }
        return [
          animateEl(
            el,
            [
              { transform: tf(center.x, center.y + 30, 0.55, 0, ` ${P} rotateY(-180deg)`), opacity: 0, offset: 0 },
              { transform: tf(center.x, center.y, 1.08, 0, ` ${P} rotateY(-20deg)`), opacity: 1, offset: 0.14 },
              { transform: tf(center.x, center.y, 1, 0, ` ${P} rotateY(0deg)`), opacity: 1, offset: 0.2 },
              { transform: tf(center.x, center.y - 4, 1.02, 0, ` ${P} rotateY(0deg)`), opacity: 1, offset: 0.62 },
              { transform: tf(seat.x, seat.y, 0.22, 0, ` ${P} rotateY(0deg)`), opacity: 0.15, offset: 1, easing: 'ease-in' },
            ].map((f, i, arr) => (i === arr.length - 2 ? { ...f, easing: 'cubic-bezier(.55,0,.75,.4)' } : i === 0 ? { ...f, easing: EASE } : f)),
            total,
          ),
        ];
      },
    });
    banner(
      `${info?.order ?? ''} · ${roleName(role)}`,
      silenced ? `${esc(c.name(player))} 揭示 · 被雾封` : `${esc(c.name(player))} 揭示`,
      silenced ? 'fog' : 'role',
      D(1300),
      D(120),
      0.45 + 0.17,
    );
    if (silenced) {
      c.at(t0 + D(300), () => {
        c.sfx('fog', undefined, 0.6);
        fogBloom(center, 120, D(1100));
      });
    }
    // 落入席位
    if (seat && !env.reduced) {
      c.at(t0 + total * 0.97, () => {
        ring(seat, Math.min(220, Math.max(90, seat.w * 0.9)), silenced ? FOG : GOLD, D(500));
        glowBox(seat, silenced ? FOG : GOLD, D(700), 0, 4, '14px', 0.7);
      });
    }
  });
  return 1450;
}

function built(e: Extract<GameEvent, { type: 'built' }>, t0: number, c: Ctx): number {
  const k = c.k;
  const D = (ms: number) => Math.max(140, ms * k);
  const big = isBig(e.card.defId, e.cost);
  const color = suitColor(e.card.defId);
  const startBox = c.snap.get(`uid:${e.card.uid}`) ?? null;
  // 支付费用：金币飞回银行
  if (e.cost > 0) {
    c.at(t0, () => {
      const g = goldBox(e.player);
      if (!g) return;
      coins(g, bankBox() ?? screenCenter(), Math.min(e.cost, 5), c, 0);
      floatText(`g${e.player}`, g, `−${e.cost} 金`, 'loss', D(1300));
    });
  }
  const flyAt = t0 + 160 * k;
  const flyDur = D(big ? 820 : 680);
  c.at(flyAt, () => {
    const from = startBox ?? handBox(e.player) ?? screenCenter();
    const dest = cardBox(e.card.uid) ?? cityBox(e.player);
    if (!dest) return;
    c.sfx('cardSlide', from.x);
    const W = 84; // 精灵基准宽度
    const s0 = startBox ? Math.max(0.4, Math.min(1.6, startBox.w / W)) : 0.55;
    const s1 = cardBox(e.card.uid) ? Math.max(0.3, Math.min(1.4, dest.w / W)) : 0.5;
    addReactSprite({
      kind: 'building',
      defId: e.card.defId,
      play: (el) => {
        if (env.reduced) {
          return [animateEl(el, [{ transform: tf(dest.x, dest.y, s1), opacity: 0 }, { transform: tf(dest.x, dest.y, s1), opacity: 1, offset: 0.3 }, { transform: tf(dest.x, dest.y, s1), opacity: 1, offset: 0.8 }, { transform: tf(dest.x, dest.y, s1), opacity: 0 }], flyDur)];
        }
        const path = arcFrames(from, dest, { lift: big ? 140 : 90, s0, sMid: big ? 1.5 : 1.2, s1, r0: -4, r1: 0, ease: 'inOut', steps: 16 });
        // 落地：压扁回弹，短暂停留后淡出（交给布局里的真实卡牌）
        const land = path.map((f) => ({ ...f, offset: (f.offset as number) * 0.78 }));
        const squash = tf(dest.x, dest.y, s1 * 1.06, 0, ' scaleY(0.9)');
        const rest = tf(dest.x, dest.y, s1);
        return [
          animateEl(
            el,
            [...land, { transform: squash, opacity: 1, offset: 0.84 }, { transform: rest, opacity: 1, offset: 0.9 }, { transform: rest, opacity: 0, offset: 1 }],
            flyDur / 0.78,
          ),
        ];
      },
    });
    c.at(flyAt + flyDur, () => {
      const landAt = cardBox(e.card.uid) ?? dest;
      c.sfx(big ? 'buildBig' : 'build', landAt.x);
      dust({ x: landAt.x, y: landAt.bottom - 4 }, Math.max(60, landAt.w * 1.2));
      ring(landAt, Math.max(80, landAt.w * 1.5), color, D(560), 0, 3);
      impact(landAt, color, Math.max(70, landAt.w * 1.3), D(420));
      if (big) {
        rays(landAt, 220, GOLD, D(1200));
        sparkle(landAt, GOLD, 14, D(60), 70, 1.2);
        ring(landAt, 200, GOLD, D(900), D(120), 2);
      }
    });
  });
  return (big ? 1150 : 950);
}

function seized(e: Extract<GameEvent, { type: 'seized' }>, t0: number, c: Ctx): number {
  const k = c.k;
  const D = (ms: number) => Math.max(140, ms * k);
  const color = suitColor(e.card.defId);
  c.at(t0, () => {
    const at = c.snap.get(`uid:${e.card.uid}`) ?? cityBox(e.target);
    const to = discardBox() ?? screenCenter();
    if (!at) return;
    c.sfx('seize', at.x);
    impact(at, DANGER, Math.max(110, at.w * 2), D(520));
    ring(at, Math.max(100, at.w * 2), DANGER, D(600), 0, 5);
    if (env.reduced) fadeAt('dpfx-xmark', '<b>✕</b>', at, D(900));
    shards(at, to, color, 7, D(900), D(60));
    const tb = cityBox(e.target);
    if (tb) floatText(`c${e.target}`, tb, '被征调', 'loss', D(1400), D(200));
    if (e.paid > 0) {
      const g = goldBox(e.by);
      if (g) {
        coins(g, bankBox() ?? screenCenter(), e.paid, c, D(250));
        floatText(`g${e.by}`, g, `−${e.paid} 金`, 'loss', D(1300), D(250));
      }
    }
  });
  return 1050;
}

function cityComplete(e: Extract<GameEvent, { type: 'cityComplete' }>, t0: number, c: Ctx): number {
  const k = c.k;
  const D = (ms: number) => Math.max(200, ms * k);
  c.at(t0 + 120 * k, () => {
    const seat = seatBox(e.player) ?? cityBox(e.player);
    c.sfx('fanfare');
    banner(`${esc(c.name(e.player))} 建满城区！`, e.order === 1 ? '首个完成 · 本轮结束后终局' : `第 ${e.order} 个完成`, 'gold', D(2000), D(100), 0.36);
    if (!seat) return;
    glowBox(seat, GOLD, D(1800), 0, 10, '16px');
    rays(seat, Math.max(260, seat.w * 1.6), GOLD, D(1600));
    ring(seat, Math.max(200, seat.w * 1.4), GOLD, D(900));
    ring(seat, Math.max(260, seat.w * 1.8), GOLD_DEEP, D(1100), D(200), 2);
    sparkle(seat, GOLD, 18, 0, Math.max(90, seat.w * 0.6), 1.4);
    sparkle(seat, '#fff6d8', 10, D(300), Math.max(70, seat.w * 0.45), 1);
  });
  return 1500;
}
