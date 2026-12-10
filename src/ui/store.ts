// 对局状态 store：持有 GameState，负责人类/AI 行动推进、日志、动画与台词。
import { create } from 'zustand';
import type { Action, GameEvent, GameState, PlayerId, RoleId } from '../engine/types';
import type { Persona } from '../content/types';
import { applyAction, createGame, getLegalActions, getPending, getView, getBuildingDef } from './adapters/engine';
import { createBot, chooseLine, type BotLike } from './adapters/ai';
import { shouldSpeak } from '../ai';
import { PERSONAS, personaById } from './adapters/content';
import { llmLine } from './adapters/llm';
import { formatEvent, lineCues } from './events';
import type { Difficulty } from './labels';

export type Screen = 'menu' | 'rules' | 'game';

export interface Setup {
  playerCount: 4 | 5 | 6;
  difficulty: Difficulty;
  /** 每个 AI 座位的人设 id，'random' 表示随机。 */
  personaChoice: string[];
  seed: number;
  spectate: boolean;
}

export interface LogEntry {
  id: number;
  round: number;
  text: string;
  private?: boolean;
  tone?: string;
}

export interface Bubble {
  id: number;
  text: string;
  kind: 'say' | 'think';
  ms: number;
}

export type Fx =
  | { id: number; kind: 'coin'; player: PlayerId; amount: number; from?: PlayerId }
  | { id: number; kind: 'build'; player: PlayerId; defId: string }
  | { id: number; kind: 'reveal'; player: PlayerId | null; role: RoleId }
  | { id: number; kind: 'fog'; role: RoleId }
  | { id: number; kind: 'seize'; player: PlayerId; defId: string };

interface Store {
  screen: Screen;
  setup: Setup;
  game: GameState | null;
  humanId: PlayerId | null;
  personas: (Persona | null)[];
  bots: (BotLike | null)[];
  log: LogEntry[];
  bubbles: Record<number, Bubble>;
  fx: Fx[];
  speed: number;
  paused: boolean;
  showThoughts: boolean;
  settingsOpen: boolean;
  aiThinking: boolean;
  /** 新建入城区的牌，用于入场动画。 */
  freshUids: number[];

  setScreen(s: Screen): void;
  setSetup(p: Partial<Setup>): void;
  startGame(setup?: Setup): void;
  rematch(): void;
  toMenu(): void;
  act(action: Action): void;
  aiStep(): void;
  setSpeed(v: number): void;
  setPaused(v: boolean): void;
  setShowThoughts(v: boolean): void;
  setSettingsOpen(v: boolean): void;
  dropFx(id: number): void;
  dropBubble(player: PlayerId, id: number): void;
}

let seq = 1;
const nid = () => seq++;

export function randomSeed() {
  return Math.floor(Math.random() * 1_000_000);
}

function pickPersonas(choice: string[], count: number): Persona[] {
  const used = new Set<string>();
  const chosen: (Persona | null)[] = [];
  for (let i = 0; i < count; i++) {
    const c = choice[i];
    const p = c && c !== 'random' ? personaById(c) : undefined;
    if (p && !used.has(p.id)) { used.add(p.id); chosen.push(p); } else chosen.push(null);
  }
  const pool = PERSONAS.filter((p) => !used.has(p.id)).sort(() => Math.random() - 0.5);
  return chosen.map((p, i) => p ?? pool.shift() ?? PERSONAS[i % PERSONAS.length]);
}

function actionKey(a: Action): string {
  if (a.type === 'keepCards') return `keepCards:${[...a.uids].sort((x, y) => x - y).join(',')}`;
  return JSON.stringify(a, Object.keys(a).sort());
}

export function sameAction(a: Action, b: Action) {
  return actionKey(a) === actionKey(b);
}

const created = (import.meta.hot?.data.store as ReturnType<typeof makeStore> | undefined) ?? makeStore();
if (import.meta.hot) import.meta.hot.data.store = created;
if (import.meta.env.DEV) (window as unknown as { __driftport: unknown }).__driftport = created;
/** 开发模式下跨 HMR 保留同一个 store，避免其他模块热更新时丢失对局。 */
export const useGame = created;

function makeStore() {
  return create<Store>((set, get) => {
  /** 应用动作并处理事件副作用。 */
  function commit(action: Action, thought?: string | null) {
    const { game, humanId } = get();
    if (!game) return;
    let res: { state: GameState; events: GameEvent[] };
    try {
      res = applyAction(game, action);
    } catch (e) {
      console.error('[ui] applyAction 失败', action, e);
      set({ paused: true });
      return;
    }
    const { state, events } = res;
    const newLog: LogEntry[] = [];
    const fx: Fx[] = [];
    const fresh: number[] = [];
    for (const ev of events) {
      const f = formatEvent(ev, state, humanId);
      if (f) newLog.push({ id: nid(), round: state.round, ...f });
      switch (ev.type) {
        case 'gold':
          if (ev.amount > 0) fx.push({ id: nid(), kind: 'coin', player: ev.player, amount: ev.amount });
          break;
        case 'brokerPaid':
          if (ev.amount > 0) fx.push({ id: nid(), kind: 'coin', player: ev.to, amount: ev.amount, from: ev.from });
          break;
        case 'built':
          fresh.push(ev.card.uid);
          fx.push({ id: nid(), kind: 'build', player: ev.player, defId: ev.card.defId });
          break;
        case 'roleCalled':
          if (ev.player != null) fx.push({ id: nid(), kind: 'reveal', player: ev.player, role: ev.role });
          break;
        case 'silenced':
          fx.push({ id: nid(), kind: 'fog', role: ev.target });
          break;
        case 'seized':
          fx.push({ id: nid(), kind: 'seize', player: ev.target, defId: ev.card.defId });
          break;
      }
    }
    const bubbles = { ...get().bubbles };
    const speed = get().speed;
    if (thought && get().showThoughts && action.player !== humanId) {
      bubbles[action.player] = { id: nid(), text: thought, kind: 'think', ms: Math.max(1400, 3000 / speed) };
    }
    set((st) => ({
      game: state,
      log: [...st.log, ...newLog].slice(-400),
      fx: [...st.fx, ...fx].slice(-30),
      freshUids: fresh.length ? fresh : st.freshUids,
      bubbles,
    }));
    speak(lineCues(events, game, state));
  }

  /** 按人设健谈度触发台词：同一玩家每批事件最多一句，优先级高的触发先判定。 */
  function speak(cues: ReturnType<typeof lineCues>) {
    const { personas, humanId, speed, log } = get();
    const spoken = new Set<PlayerId>();
    const ordered = [...cues].sort((a, b) => b.weight - a.weight);
    for (const c of ordered) {
      if (c.player === humanId || spoken.has(c.player)) continue;
      const persona = personas[c.player];
      if (!persona) continue;
      let ok = false;
      try { ok = shouldSpeak(persona, c.trigger, Math.random); } catch { ok = Math.random() < persona.traits.chattiness * c.weight; }
      if (!ok) continue;
      const line = chooseLine(persona, c.trigger, c.vars, Math.random);
      if (!line) continue;
      spoken.add(c.player);
      const id = nid();
      const ms = Math.max(1800, 3600 / speed);
      set((st) => ({ bubbles: { ...st.bubbles, [c.player]: { id, text: line, kind: 'say', ms } } }));
      const recent = log.slice(-6).filter((l) => !l.private).map((l) => l.text);
      void llmLine(persona, c.trigger, c.vars, line, recent).then((alt) => {
        if (!alt) return;
        const cur = get().bubbles[c.player];
        if (cur && cur.id === id) set((st) => ({ bubbles: { ...st.bubbles, [c.player]: { ...cur, text: alt, ms: ms + 1500 } } }));
      });
    }
  }

  return {
    screen: 'menu',
    setup: { playerCount: 5, difficulty: 'normal', personaChoice: ['random', 'random', 'random', 'random', 'random', 'random'], seed: randomSeed(), spectate: false },
    game: null,
    humanId: null,
    personas: [],
    bots: [],
    log: [],
    bubbles: {},
    fx: [],
    speed: 1,
    paused: false,
    showThoughts: false,
    settingsOpen: false,
    aiThinking: false,
    freshUids: [],

    setScreen: (screen) => set({ screen }),
    setSetup: (p) => set((st) => ({ setup: { ...st.setup, ...p } })),

    startGame(setupArg) {
      const setup = setupArg ?? get().setup;
      const n = setup.playerCount;
      const humanId: PlayerId | null = setup.spectate ? null : 0;
      const aiCount = setup.spectate ? n : n - 1;
      const chosen = pickPersonas(setup.personaChoice, aiCount);
      const personas: (Persona | null)[] = [];
      const players: { name: string; isHuman: boolean }[] = [];
      let k = 0;
      for (let i = 0; i < n; i++) {
        if (i === humanId) { personas.push(null); players.push({ name: '你', isHuman: true }); }
        else { const p = chosen[k++]; personas.push(p); players.push({ name: p.name, isHuman: false }); }
      }
      const game = createGame({ players, seed: setup.seed });
      const bots = personas.map((p, i) => (p ? createBot(setup.difficulty, p, (setup.seed * 31 + i * 7919) >>> 0) : null));
      const log: LogEntry[] = [];
      for (const ev of game.log) {
        const f = formatEvent(ev, game, humanId);
        if (f) log.push({ id: nid(), round: game.round, ...f });
      }
      set({ setup, screen: 'game', game, humanId, personas, bots, log, bubbles: {}, fx: [], paused: false, freshUids: [] });
      speak(personas.map((_, i) => ({ player: i, trigger: 'gameStart' as const, vars: {}, weight: 0.6 })));
    },

    rematch() {
      const setup = { ...get().setup, seed: randomSeed() };
      get().startGame(setup);
    },

    toMenu: () => set({ screen: 'menu', game: null, bubbles: {}, fx: [] }),

    act(action) {
      const { game, humanId } = get();
      if (!game || humanId == null || action.player !== humanId) return;
      const legal = getLegalActions(game, humanId);
      if (!legal.some((a) => sameAction(a, action))) {
        console.warn('[ui] 非法动作被拦截', action);
        return;
      }
      commit(legal.find((a) => sameAction(a, action))!);
    },

    aiStep() {
      const { game, humanId, bots } = get();
      if (!game) return;
      const pend = getPending(game);
      if (!pend || pend.player === humanId) return;
      const bot = bots[pend.player];
      const legal = getLegalActions(game, pend.player);
      if (!legal.length) {
        console.error('[ui] AI 无合法动作', pend);
        set({ paused: true });
        return;
      }
      let action: Action = legal[legal.length - 1];
      let thought: string | null = null;
      if (bot) {
        try {
          const view = getView(game, pend.player);
          const names = Object.fromEntries(game.players.map((p) => [p.id, p.id === humanId ? '你' : p.name]));
          const chosen = bot.decide(view, legal, { names });
          const match = legal.find((a) => sameAction(a, chosen));
          if (match) action = match;
          else console.warn('[ui] AI 返回非法动作，改用兜底', chosen);
          thought = bot.thought();
        } catch (e) {
          console.error('[ui] AI decide 出错，改用兜底', e);
        }
      }
      commit(action, thought);
    },

    setSpeed: (speed) => set({ speed }),
    setPaused: (paused) => set({ paused }),
    setShowThoughts: (showThoughts) => set({ showThoughts }),
    setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
    dropFx: (id) => set((st) => ({ fx: st.fx.filter((f) => f.id !== id) })),
    dropBubble: (player, id) =>
      set((st) => {
        if (st.bubbles[player]?.id !== id) return st;
        const b = { ...st.bubbles };
        delete b[player];
        return { bubbles: b };
      }),
  };
  });
}

export function buildingCost(defId: string): number {
  try { return getBuildingDef(defId).cost; } catch { return 0; }
}
