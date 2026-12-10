// 首局桌面导览：高亮遮罩 + 说明气泡，按 data-tour / data-anchor 定位。可跳过，可键盘操作。
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import type { PlayerId } from '../../../engine/types';
import { usePrefs } from '../../prefs';
import { useGame } from '../../store';
import '../../styles/onboarding.css';

interface Step {
  id: string;
  /** 选择器回退链：取第一个能匹配到可见元素的选择器，匹配到的全部元素取并集矩形。 */
  sel: string[];
  title: string;
  body: string;
}

function buildSteps(me: PlayerId, opp: PlayerId | null): Step[] {
  return [
    {
      id: 'welcome',
      sel: [],
      title: '欢迎入席，会长',
      body: '浮港议会的规矩很简单：在云屿上修建筑，建筑费用就是分数。有人建满 7 座，打完当轮即终局，分高者得议席。花一分钟认识一下这张桌子。',
    },
    {
      id: 'hand',
      sel: [`[data-tour="hand"]`, `[data-anchor="hand-${me}"]`],
      title: '你的手牌',
      body: '每张都是一座建筑：左上是费用，颜色是所属行会。回合里付钱打出它，就能把它建进城区。',
    },
    {
      id: 'city',
      sel: [`[data-tour="city"]`, `[data-anchor="city-${me}"]`],
      title: '你的城区',
      body: '建好的建筑放在这里。不能建同名建筑；集齐商埠、风祠、星学、卫所、奇观五色，终局再 +3。',
    },
    {
      id: 'gold',
      sel: [`[data-anchor="gold-${me}"]`, `[data-anchor="seat-${me}"]`],
      title: '金币与身份',
      body: '你的金币、手牌数和本轮角色都在这里。金币多了要小心掮客，城区便宜的楼要小心守望官。',
    },
    {
      id: 'dial',
      sel: [`[data-tour="dial"]`, `[data-anchor="dial"]`, `[data-anchor^="clock-"]`],
      title: '钟序盘',
      body: '8 个角色按钟序 1→8 排在盘上。每轮先暗选角色，再按钟序依次呼叫：被呼叫者揭示身份、进行回合。',
    },
    {
      id: 'key',
      sel: [`[data-anchor="key"]`],
      title: '潮汐钥匙',
      body: '持钥匙者每轮第一个选角色，可挑的最多。想抢钥匙？选港督。',
    },
    {
      id: 'bank',
      sel: [`[data-anchor="bank"], [data-anchor="deck"]`, `[data-anchor="bank"]`],
      title: '银行与牌堆',
      body: '回合开始时二选一：从银行拿 2 金，或从牌堆抽 2 张留 1 张。之后才能建造与发动能力。',
    },
    ...(opp != null
      ? [
          {
            id: 'opp',
            sel: [`[data-anchor="seat-${opp}"]`],
            title: '你的对手',
            body: '每位 NPC 都有性格与旧账，会记仇、会诈选，也会开口说话。打开"思考气泡"能看到他们的盘算。',
          },
        ]
      : []),
    {
      id: 'controls',
      sel: [`[data-tour="controls"]`, `.topbar-mid`, `.topbar`],
      title: '节奏与设置',
      body: '这里调节 NPC 的速度、暂停或单步执行。规则手册和设置随时可以打开。',
    },
    {
      id: 'go',
      sel: [],
      title: '开局',
      body: '选角面板马上弹出。第一次遇到关键时刻时，桌边会出现一次性小提示。祝你拿下议席。',
    },
  ];
}

type Rect = { x: number; y: number; w: number; h: number };

function measure(sel: string[]): Rect | null {
  for (const s of sel) {
    let els: Element[] = [];
    try {
      els = Array.from(document.querySelectorAll(s));
    } catch {
      continue;
    }
    const rects = els.map((e) => e.getBoundingClientRect()).filter((r) => r.width > 2 && r.height > 2);
    if (!rects.length) continue;
    const x = Math.min(...rects.map((r) => r.left));
    const y = Math.min(...rects.map((r) => r.top));
    const r = Math.max(...rects.map((r) => r.right));
    const b = Math.max(...rects.map((r) => r.bottom));
    return { x, y, w: r - x, h: b - y };
  }
  return null;
}

const PAD = 10;
const BW = 360;

function bubblePos(r: Rect | null, bh: number): { left: number; top: number; arrow: 'up' | 'down' | 'left' | 'right' | null } {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const bw = Math.min(BW, vw - 24);
  if (!r) return { left: (vw - bw) / 2, top: Math.max(12, (vh - bh) / 2), arrow: null };
  const clampX = (x: number) => Math.max(12, Math.min(vw - bw - 12, x));
  const clampY = (y: number) => Math.max(12, Math.min(vh - bh - 12, y));
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const gap = PAD + 16;
  if (vh - (r.y + r.h) > bh + gap) return { left: clampX(cx - bw / 2), top: r.y + r.h + gap, arrow: 'up' };
  if (r.y > bh + gap) return { left: clampX(cx - bw / 2), top: r.y - gap - bh, arrow: 'down' };
  if (vw - (r.x + r.w) > bw + gap) return { left: r.x + r.w + gap, top: clampY(cy - bh / 2), arrow: 'left' };
  if (r.x > bw + gap) return { left: r.x - gap - bw, top: clampY(cy - bh / 2), arrow: 'right' };
  return { left: clampX(cx - bw / 2), top: clampY(cy - bh / 2), arrow: null };
}

export function Tour() {
  const screen = useGame((s) => s.screen);
  const humanId = useGame((s) => s.humanId);
  const hasGame = useGame((s) => !!s.game);
  const tourDone = usePrefs((s) => s.tourDone);
  const active = screen === 'game' && hasGame && humanId != null && !tourDone;
  return <AnimatePresence>{active && <TourRun key="tour" me={humanId!} />}</AnimatePresence>;
}

function TourRun({ me }: { me: PlayerId }) {
  const n = useGame((s) => s.game?.players.length ?? 0);
  const finishTour = usePrefs((s) => s.finishTour);
  const steps = useMemo(() => buildSteps(me, n > 1 ? (me + 2) % n : null), [me, n]);
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [bh, setBh] = useState(190);
  const step = steps[i];

  // 暂停 NPC，标记导览中（供 CSS 隐藏弹层）
  useEffect(() => {
    const g = useGame.getState();
    const wasPaused = g.paused;
    g.setPaused(true);
    document.documentElement.dataset.tourActive = 'true';
    return () => {
      delete document.documentElement.dataset.tourActive;
      if (!wasPaused) useGame.getState().setPaused(false);
    };
  }, []);

  useLayoutEffect(() => {
    let raf = 0;
    let last = '';
    const tick = () => {
      const r = step.sel.length ? measure(step.sel) : null;
      const k = r ? `${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.w)},${Math.round(r.h)}` : '-';
      if (k !== last) {
        last = k;
        setRect(r);
      }
      raf = window.setTimeout(tick, 250) as unknown as number;
    };
    tick();
    return () => window.clearTimeout(raf);
  }, [step]);

  const next = useCallback(() => (i < steps.length - 1 ? setI(i + 1) : finishTour()), [i, steps.length, finishTour]);
  const prev = useCallback(() => setI((x) => Math.max(0, x - 1)), []);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        next();
      } else if (e.key === 'ArrowLeft') {
        e.stopPropagation();
        prev();
      } else if (e.key === 'Escape') {
        e.stopPropagation();
        finishTour();
      }
    };
    window.addEventListener('keydown', h, true);
    return () => window.removeEventListener('keydown', h, true);
  }, [next, prev, finishTour]);

  const hole = rect ? { x: rect.x - PAD, y: rect.y - PAD, w: rect.w + PAD * 2, h: rect.h + PAD * 2 } : null;
  const pos = bubblePos(hole, bh);
  const ease = [0.2, 0.8, 0.2, 1] as const;

  return (
    <motion.div className="dp-tour" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
      <div className="dp-tour-block" onClick={next} />
      <motion.div
        className={`dp-tour-hole${hole ? '' : ' is-none'}`}
        initial={false}
        animate={
          hole
            ? { left: hole.x, top: hole.y, width: hole.w, height: hole.h, borderRadius: 14 }
            : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0, borderRadius: 0 }
        }
        transition={{ duration: 0.45, ease }}
      />
      <motion.div
        className={`dp-tour-bubble${pos.arrow ? ` arrow-${pos.arrow}` : ''}`}
        style={{ width: Math.min(BW, window.innerWidth - 24) }}
        initial={false}
        animate={{ left: pos.left, top: pos.top }}
        transition={{ duration: 0.45, ease }}
        ref={(el) => {
          if (el && Math.abs(el.offsetHeight - bh) > 2) setBh(el.offsetHeight);
        }}
        role="dialog"
        aria-live="polite"
        aria-label={step.title}
      >
        <AnimatePresence mode="wait">
          <motion.div key={step.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
            <div className="dp-tour-count">
              {i + 1} / {steps.length}
            </div>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </motion.div>
        </AnimatePresence>
        <div className="dp-tour-dots" aria-hidden="true">
          {steps.map((s, k) => (
            <i key={s.id} className={k === i ? 'on' : k < i ? 'done' : ''} />
          ))}
        </div>
        <div className="dp-tour-actions">
          <button type="button" className="dp-btn dp-btn-ghost dp-tour-skip" onClick={finishTour}>
            跳过导览
          </button>
          <span>
            {i > 0 && (
              <button type="button" className="dp-btn dp-btn-ghost" onClick={prev}>
                上一步
              </button>
            )}
            <button type="button" className="dp-btn dp-btn-gold" onClick={next} autoFocus>
              {i === steps.length - 1 ? '开始对局' : '下一步'}
            </button>
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}
