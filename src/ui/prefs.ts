// 界面偏好 store：主菜单、引导、设置、终局使用。持久化到 localStorage（全部 try/catch）。
// 游戏速度与思考气泡同时写回对局 store（useGame），使两者保持同步。
import { create } from 'zustand';
import { useGame } from './store';

export type HintId = 'draft' | 'myTurn' | 'canBuild' | 'fogged';

export interface Prefs {
  reducedMotion: boolean;
  tourDone: boolean;
  seenHints: Partial<Record<HintId, boolean>>;
  speed: number;
  showThoughts: boolean;
}

const STORAGE_KEY = 'driftport.prefs.v1';

const DEFAULTS: Prefs = {
  reducedMotion: false,
  tourDone: false,
  seenHints: {},
  speed: 1,
  showThoughts: false,
};

function load(): Prefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS };
    const v = JSON.parse(raw) as Partial<Prefs>;
    return { ...DEFAULTS, ...v, seenHints: { ...(v.seenHints ?? {}) } };
  } catch {
    return { ...DEFAULTS };
  }
}

function save(p: Prefs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    /* 存储不可用 */
  }
}

interface PrefsStore extends Prefs {
  set(p: Partial<Prefs>): void;
  markHint(id: HintId): void;
  finishTour(): void;
  resetGuides(): void;
}

export const usePrefs = create<PrefsStore>((set, get) => {
  const commit = (p: Partial<Prefs>) => {
    set(p);
    const { set: _s, markHint: _m, finishTour: _f, resetGuides: _r, ...data } = get();
    void _s; void _m; void _f; void _r;
    save(data);
  };
  return {
    ...load(),
    set: commit,
    markHint: (id) => commit({ seenHints: { ...get().seenHints, [id]: true } }),
    finishTour: () => commit({ tourDone: true }),
    resetGuides: () => commit({ tourDone: false, seenHints: {} }),
  };
});

/** 界面临时状态（不持久化）：主菜单打开时直接进入哪个面板。 */
interface MenuIntent {
  intent: 'title' | 'setup' | 'spectate';
  setIntent(i: MenuIntent['intent']): void;
}
export const useMenuIntent = create<MenuIntent>((set) => ({
  intent: 'title',
  setIntent: (intent) => set({ intent }),
}));

let synced = false;
/** 把持久化的速度与思考气泡写入对局 store，并订阅其变化回写偏好。只执行一次。 */
export function syncPrefsWithGame() {
  if (synced) return;
  synced = true;
  const p = usePrefs.getState();
  const g = useGame.getState();
  if (g.speed !== p.speed) g.setSpeed(p.speed);
  if (g.showThoughts !== p.showThoughts) g.setShowThoughts(p.showThoughts);
  useGame.subscribe((s, prev) => {
    if (s.speed !== prev.speed || s.showThoughts !== prev.showThoughts) {
      const cur = usePrefs.getState();
      if (cur.speed !== s.speed || cur.showThoughts !== s.showThoughts) cur.set({ speed: s.speed, showThoughts: s.showThoughts });
    }
  });
  applyReducedMotionAttr(p.reducedMotion);
  usePrefs.subscribe((s, prev) => {
    if (s.reducedMotion !== prev.reducedMotion) applyReducedMotionAttr(s.reducedMotion);
  });
}

/** 在 <html> 上标记 data-reduce-motion，供其他模块的 CSS 使用。 */
function applyReducedMotionAttr(v: boolean) {
  try {
    if (v) document.documentElement.dataset.reduceMotion = 'true';
    else delete document.documentElement.dataset.reduceMotion;
  } catch {
    /* 非浏览器环境 */
  }
}

/** 系统或设置要求减少动效。 */
export function useReducedMotion(): boolean {
  const pref = usePrefs((s) => s.reducedMotion);
  const sys = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  return pref || sys;
}
