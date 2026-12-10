// 角色推断质量评估：对比"偏好模型"与"只用硬约束（均匀）"对真实角色的命中率。
// 用法：npx tsx scripts/belief-eval.ts --games 40 --players 5 [--temp 1.0] [--eps 0.2]

import { applyAction, createGame, getLegalActions, getPending, getView, type RoleId } from '../src/engine/index.ts';
import { computeBelief, createBot, createMemory, makeRng, NEUTRAL_TRAITS, type BotContext } from '../src/ai/index.ts';
import { updateMemory } from '../src/ai/memory.ts';

const argv = process.argv.slice(2);
const get = (k: string, d: string) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : d;
};
const games = Number(get('games', '40'));
const n = Number(get('players', '5'));
const temps = get('temp', '0.5,1.0,2.0').split(',').map(Number);
const eps = Number(get('eps', '0.2'));
const opp = get('opp', 'normal') as 'normal' | 'easy' | 'random';

interface Acc {
  top1: number;
  pTruth: number;
  logLik: number;
  count: number;
}
const mk = (): Acc => ({ top1: 0, pTruth: 0, logLik: 0, count: 0 });
const accs = new Map<string, { draft: Acc; action: Acc }>();
const variants = ['uniform', ...temps.map((t) => `pref τ=${t}`)];
for (const v of variants) accs.set(v, { draft: mk(), action: mk() });

for (let g = 0; g < games; g++) {
  const seed = 1000 + g;
  let s = createGame({ players: Array.from({ length: n }, (_, i) => ({ name: `P${i}`, isHuman: false })), seed });
  const bots = Array.from({ length: n }, () => createBot(opp));
  const ctxs: BotContext[] = Array.from({ length: n }, (_, i) => ({
    rng: makeRng(seed * 7 + i),
    traits: NEUTRAL_TRAITS,
    difficulty: opp === 'random' ? 'easy' : opp,
    memory: createMemory(),
  }));
  const obsMem = Array.from({ length: n }, () => createMemory());
  for (let step = 0; step < 5000; step++) {
    const pend = getPending(s);
    if (!pend) break;
    const p = pend.player;
    const view = getView(s, p);
    updateMemory(view, obsMem[p]);
    // 只在每轮选完角色后第一次轮到 p 时评估（行动阶段）或 p 选角时（选角阶段）
    const phaseKey = view.phase === 'draft' ? 'draft' : 'action';
    if (view.phase === 'draft' || (view.turn && view.turn.step !== 'main')) {
      for (const v of variants) {
        const b =
          v === 'uniform'
            ? computeBelief(view, obsMem[p], { uniform: true })
            : computeBelief(view, obsMem[p], { temp: Number(v.split('=')[1]), epsilon: eps });
        const acc = accs.get(v)![phaseKey];
        for (const k of Object.keys(b.probs)) {
          const q = +k;
          const truth = s.players[q].role as RoleId;
          const dist = b.probs[q];
          let best: RoleId | null = null;
          let bp = -1;
          for (const r of Object.keys(dist) as RoleId[]) if (dist[r]! > bp) ((bp = dist[r]!), (best = r));
          acc.count++;
          if (best === truth) acc.top1++;
          const pt = dist[truth] ?? 0;
          acc.pTruth += pt;
          acc.logLik += Math.log(Math.max(1e-6, pt));
        }
      }
    }
    const legal = getLegalActions(s, p);
    const a = bots[p].decide(view, legal, ctxs[p]);
    s = applyAction(s, a).state;
  }
}

console.log(`角色推断评估：${n} 人局 ${games} 局，对手 ${opp}，ε=${eps}`);
for (const v of variants) {
  const { draft, action } = accs.get(v)!;
  const f = (a: Acc) =>
    `命中 ${((a.top1 / a.count) * 100).toFixed(1)}%  真实角色概率 ${(a.pTruth / a.count).toFixed(3)}  对数似然 ${(a.logLik / a.count).toFixed(3)}  (n=${a.count})`;
  console.log(`${v.padEnd(10)} 选角阶段：${f(draft)}`);
  console.log(`${''.padEnd(10)} 行动阶段：${f(action)}`);
}
