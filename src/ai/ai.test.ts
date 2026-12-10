import { describe, expect, it } from 'vitest';
import {
  applyAction,
  createGame,
  getLegalActions,
  getPending,
  getView,
  type Action,
  type GameState,
  type RoleId,
} from '../engine/index.ts';
import { PERSONAS } from '../content/personas.ts';
import {
  NOBODY,
  chooseLine,
  computeBelief,
  createBot,
  createMemory,
  makeRng,
  NEUTRAL_TRAITS,
  sanitizeLine,
  type BotContext,
  type Difficulty,
} from './index.ts';

type Seat = Difficulty | 'random';

function newGame(n: number, seed: number): GameState {
  return createGame({ players: Array.from({ length: n }, (_, i) => ({ name: `P${i}`, isHuman: false })), seed });
}

function ctxFor(d: Seat, seed: number, i: number): BotContext {
  return {
    rng: makeRng(seed * 31 + i),
    traits: PERSONAS[i % PERSONAS.length]?.traits ?? NEUTRAL_TRAITS,
    difficulty: d === 'random' ? 'easy' : d,
    memory: createMemory(),
    iterationBudget: 12,
    timeBudgetMs: 1000,
  };
}

/** 跑完一局，onDecision 在每个决策点回调。 */
function playOut(lineup: Seat[], seed: number, onDecision?: (s: GameState, p: number, a: Action, legal: Action[]) => void): GameState {
  let s = newGame(lineup.length, seed);
  const bots = lineup.map((d) => createBot(d));
  const ctxs = lineup.map((d, i) => ctxFor(d, seed, i));
  for (let step = 0; step < 5000; step++) {
    const pend = getPending(s);
    if (!pend) break;
    const p = pend.player;
    const legal = getLegalActions(s, p);
    const a = bots[p].decide(getView(s, p), legal, ctxs[p]);
    onDecision?.(s, p, a, legal);
    s = applyAction(s, a).state;
  }
  return s;
}

describe('bot 合法性', () => {
  const lineups: Seat[][] = [
    ['random', 'easy', 'normal', 'hard'],
    ['normal', 'normal', 'easy', 'master', 'random'],
    ['hard', 'normal', 'easy', 'normal', 'random', 'easy'],
  ];
  lineups.forEach((lineup, li) => {
    it(`${lineup.length} 人局 ${lineup.join('/')} 每步都返回合法动作并正常终局`, () => {
      let decisions = 0;
      const s = playOut(lineup, 100 + li, (_s, _p, a, legal) => {
        decisions++;
        const keys = legal.map((x) => JSON.stringify(x));
        expect(keys).toContain(JSON.stringify(a));
      });
      expect(s.phase).toBe('gameOver');
      expect(decisions).toBeGreaterThan(20);
    }, 60_000);
  });

  it('每个 bot 都给出中文理由', () => {
    let s = newGame(5, 7);
    const bot = createBot('normal');
    const ctx = ctxFor('normal', 7, 0);
    for (let i = 0; i < 60; i++) {
      const pend = getPending(s);
      if (!pend) break;
      const legal = getLegalActions(s, pend.player);
      const a = bot.decide(getView(s, pend.player), legal, ctx);
      expect(bot.lastThought?.text.length ?? 0).toBeGreaterThan(0);
      s = applyAction(s, a).state;
    }
  });
});

describe('信念分布', () => {
  it('每名已选角对手的分布归一，真实角色在支撑集中', () => {
    let checked = 0;
    for (const n of [4, 5, 6]) {
      for (let seed = 1; seed <= 3; seed++) {
        playOut(new Array<Seat>(n).fill('normal'), seed * 17 + n, (s, p) => {
          const view = getView(s, p);
          const b = computeBelief(view, null);
          expect(b.relaxed).toBe(0);
          for (const k of Object.keys(b.probs)) {
            const q = +k;
            const dist = b.probs[q];
            const sum = Object.values(dist).reduce((x, y) => x + (y ?? 0), 0);
            expect(sum).toBeCloseTo(1, 6);
            const truth = s.players[q].role as RoleId;
            expect(dist[truth] ?? 0).toBeGreaterThan(0);
            checked++;
          }
          // 每个角色的持有者分布（含"无人"）归一
          for (const r of b.pool) {
            const h = b.holder[r];
            const sum = Object.values(h).reduce((x, y) => x + y, 0);
            expect(sum).toBeCloseTo(1, 6);
            expect(h[NOBODY]).toBeGreaterThanOrEqual(0);
          }
        });
      }
    }
    expect(checked).toBeGreaterThan(100);
  }, 120_000);
});

describe('台词', () => {
  it('chooseLine 填充占位符且缺变量时跳过该模板', () => {
    const p = PERSONAS[0];
    const rng = makeRng(1);
    const line = chooseLine(p, 'robbed', { target: '岳铮', gold: 3 }, rng);
    expect(line).toBeTruthy();
    expect(line).not.toMatch(/\{(target|gold)\}/);
    const line2 = chooseLine(p, 'robbed', {}, rng);
    if (line2) expect(line2).not.toMatch(/\{/);
  });

  it('sanitizeLine 去掉引号与说话人前缀并截断到 40 字', () => {
    expect(sanitizeLine('「贾斛：钱要算清。」', '贾斛')).toBe('钱要算清。');
    expect(Array.from(sanitizeLine('啊'.repeat(80))).length).toBe(40);
  });
});
