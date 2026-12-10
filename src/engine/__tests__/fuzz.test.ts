import { describe, expect, it } from 'vitest';
import {
  applyAction,
  cloneState,
  determinize,
  getLegalActions,
  getPending,
  getView,
  type GameState,
} from '../index.ts';
import { CARD_COUNT, newGame, playRandomGame, randomAction, totalCards } from './helpers.ts';

describe('随机对局', () => {
  for (const n of [4, 5, 6]) {
    it(`${n} 人局 500 局随机合法动作都能结束`, () => {
      let maxRound = 0;
      for (let seed = 1; seed <= 500; seed++) {
        const { state } = playRandomGame(n, seed * 31 + n);
        expect(state.phase).toBe('gameOver');
        expect(totalCards(state)).toBe(CARD_COUNT);
        maxRound = Math.max(maxRound, state.round);
      }
      expect(maxRound).toBeLessThan(100);
    });
  }

  it('同种子同动作序列结果一致', () => {
    const a = playRandomGame(5, 42).state;
    const b = playRandomGame(5, 42).state;
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it('applyAction 不修改入参，牌数守恒，determinize 可继续对局', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const n = 4 + (seed % 3);
      let s: GameState = newGame(n, seed);
      const rng = { rngState: seed };
      let steps = 0;
      while (getPending(s) && steps < 5000) {
        const before = JSON.stringify(s);
        const a = randomAction(s, rng);
        const next = applyAction(s, a).state;
        expect(JSON.stringify(s)).toBe(before);
        expect(totalCards(next)).toBe(CARD_COUNT);
        if (steps % 7 === 0) {
          const pend = getPending(s)!;
          const view = getView(s, pend.player);
          const d = determinize(view, steps + seed);
          expect(totalCards(d)).toBe(CARD_COUNT);
          // 对同一视角而言，补全状态的视图与原视图在公开/本人信息上一致
          const v2 = getView(d, pend.player);
          expect(v2.self.hand).toEqual(view.self.hand);
          expect(v2.opponents.map((o) => [o.handCount, o.gold, o.city, o.revealedRole])).toEqual(
            view.opponents.map((o) => [o.handCount, o.gold, o.city, o.revealedRole]),
          );
          expect(v2.deckCount).toBe(view.deckCount);
          expect(v2.discardCount).toBe(view.discardCount);
          expect(v2.draft.available).toEqual(view.draft.available);
          expect(getLegalActions(d, pend.player).length).toBe(getLegalActions(s, pend.player).length);
          // 补全状态可以继续推进到结束
          let dd = d;
          let k = 0;
          while (getPending(dd) && k < 3000) {
            dd = applyAction(dd, randomAction(dd, rng)).state;
            k++;
          }
          expect(dd.phase).toBe('gameOver');
          expect(dd.log.length).toBe(0);
        }
        s = next;
        steps++;
      }
    }
  });

  it('determinize 的角色分配满足选角约束', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const n = 4 + (seed % 3);
      let s = newGame(n, seed);
      const rng = { rngState: seed };
      // 推进到行动阶段中间
      const stop = 3 + (seed % 15);
      for (let i = 0; i < stop && getPending(s); i++) s = applyAction(s, randomAction(s, rng)).state;
      if (!getPending(s)) continue;
      for (const me of s.players.map((p) => p.id)) {
        const view = getView(s, me);
        for (let k = 0; k < 5; k++) {
          const d = determinize(view, k * 101 + seed);
          // 角色全集守恒
          const all = [
            ...d.draft.available,
            ...d.draft.faceUpRemoved,
            ...d.draft.faceDownRemoved,
            ...d.players.map((p) => p.role).filter((r) => r !== null),
          ].sort();
          expect(new Set(all).size).toBe(8);
          expect(all.length).toBe(8);
          // 我已知的事实保持不变
          expect(d.players[me].role).toBe(s.players[me].role);
          for (const p of s.players) if (p.revealed) expect(d.players[p.id].role).toBe(p.role);
          // 行动阶段：未揭示者的角色钟序必须大于当前呼叫
          if (d.phase === 'action') {
            for (const p of d.players)
              if (!p.revealed && p.role) {
                const order = ['mistwalker', 'broker', 'cartographer', 'harbormaster', 'oracle', 'scholar', 'engineer', 'warden'].indexOf(p.role) + 1;
                expect(order).toBeGreaterThan(d.callIndex);
              }
          }
        }
      }
    }
  });

  it('性能：1000 局随机对局', () => {
    const t0 = performance.now();
    let actions = 0;
    for (let seed = 1; seed <= 1000; seed++) {
      const { steps } = playRandomGame(4 + (seed % 3), seed);
      actions += steps;
    }
    const ms = performance.now() - t0;
    // 额外测一下 cloneState 速度
    const s = playRandomGame(5, 3, 60).state;
    const t1 = performance.now();
    for (let i = 0; i < 100000; i++) cloneState(s);
    const cloneMs = performance.now() - t1;
    const view = getView(s, 0);
    const t2 = performance.now();
    for (let i = 0; i < 20000; i++) determinize(view, i);
    const detMs = performance.now() - t2;
    console.log(
      `[perf] 1000 局随机对局 ${ms.toFixed(0)} ms，共 ${actions} 个动作（${((actions / ms) * 1000).toFixed(0)} 动作/秒）；` +
        `cloneState 10 万次 ${cloneMs.toFixed(0)} ms；determinize 2 万次 ${detMs.toFixed(0)} ms`,
    );
    expect(ms).toBeGreaterThan(0);
  });
});
