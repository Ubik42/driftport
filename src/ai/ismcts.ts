// 信息集蒙特卡洛树搜索（SO-ISMCTS，多人 max-n 回报）。
//
// 每次迭代：按信念抽一个确定化世界（engine.determinize + 信念重写角色）→ 沿树下降（UCB，
// 子节点按"在此世界中是否合法"统计可用次数）→ 扩展一个新动作 → 用快速策略推演到本轮结束 →
// 叶节点用估值换成各玩家胜率向量 → 回传。树深度有限，深处交给 rollout。
// 根节点用启发式得分做渐进偏置（progressive bias），在迭代数较少时仍然稳健。

import type { Action, GameState, PlayerView } from '../engine/types.ts';
import { determinize, getLegalActions, getPending } from '../engine/index.ts';
import { applyWorld, sampleWorld, type Belief } from './belief.ts';
import { stateValues, winVector } from './evaluate.ts';
import { fastAction } from './policy.ts';
import { applyState } from './heuristic.ts';
import type { Rng } from './types.ts';

export interface SearchOptions {
  timeMs: number;
  maxIterations?: number;
  /** 树的最大深度（决策层数）。 */
  maxDepth: number;
  /** UCB 探索常数。 */
  c: number;
  /** 根节点先验（与 legal 同序，已归一到 0..1），以及偏置权重。 */
  prior?: number[];
  priorWeight?: number;
  /** rollout 中宣告目标的"读人"能力 0..1。 */
  omniscience: number;
  /** 推演到第几轮结束（相对当前轮，0 = 本轮结束）。 */
  extraRounds: number;
}

interface Node {
  visits: number;
  avail: number;
  reward: number[];
  children: Map<string, Node>;
}

function newNode(n: number): Node {
  return { visits: 0, avail: 0, reward: new Array<number>(n).fill(0), children: new Map() };
}

export function actionKey(a: Action): string {
  switch (a.type) {
    case 'pickRole':
      return `pick:${a.role}`;
    case 'announceSilence':
      return `sil:${a.target}`;
    case 'announceBroker':
      return `bro:${a.target}`;
    case 'keepCards':
      return `keep:${a.uids.slice().sort((x, y) => x - y).join(',')}`;
    case 'build':
      return `build:${a.uid}`;
    case 'cartographerSwap':
      return `swap:${a.target}`;
    case 'wardenSeize':
      return `seize:${a.target}:${a.uid}`;
    default:
      return a.type;
  }
}

export interface SearchResult {
  action: Action;
  index: number;
  iterations: number;
  ms: number;
  stats: { visits: number; mean: number }[];
  winRate: number;
}

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

export function ismcts(view: PlayerView, legal: Action[], belief: Belief, rng: Rng, opts: SearchOptions): SearchResult {
  const me = view.me;
  const n = view.opponents.length + 1;
  const root = newNode(n);
  const rootKeys = legal.map(actionKey);
  const start = now();
  const horizonRound = view.round + opts.extraRounds;
  const maxIter = opts.maxIterations ?? Infinity;
  let it = 0;

  const rollout = (s0: GameState): GameState => {
    let s = s0;
    for (let steps = 0; steps < 400; steps++) {
      if (s.phase === 'gameOver' || s.round > horizonRound) break;
      const pend = getPending(s);
      if (!pend) break;
      const lg = getLegalActions(s, pend.player);
      if (!lg.length) break;
      s = applyState(s, fastAction(s, lg, rng, opts.omniscience));
    }
    return s;
  };

  while (it < maxIter) {
    if (it > 0 && now() - start >= opts.timeMs) break;
    it++;
    const seed = Math.floor(rng() * 0x7fffffff);
    let s = determinize(view, seed);
    applyWorld(s, view, sampleWorld(belief, rng));

    const path: Node[] = [];
    let node = root;
    let depth = 0;
    for (;;) {
      if (s.phase === 'gameOver' || s.round > horizonRound || depth >= opts.maxDepth) break;
      const pend = getPending(s);
      if (!pend) break;
      const lg = depth === 0 ? legal : getLegalActions(s, pend.player);
      if (!lg.length) break;
      const keys = depth === 0 ? rootKeys : lg.map(actionKey);
      const untried: number[] = [];
      for (let i = 0; i < lg.length; i++) {
        const ch = node.children.get(keys[i]);
        if (ch) ch.avail++;
        else untried.push(i);
      }
      let chosen: number;
      let child: Node;
      if (untried.length) {
        if (depth === 0 && opts.prior) {
          chosen = untried.reduce((b, i) => (opts.prior![i] > opts.prior![b] ? i : b), untried[0]);
        } else {
          chosen = untried[Math.floor(rng() * untried.length)];
        }
        child = newNode(n);
        child.avail = 1;
        node.children.set(keys[chosen], child);
      } else {
        let best = -Infinity;
        chosen = 0;
        const p = pend.player;
        for (let i = 0; i < lg.length; i++) {
          const ch = node.children.get(keys[i])!;
          let u = ch.reward[p] / ch.visits + opts.c * Math.sqrt(Math.log(Math.max(1, ch.avail)) / ch.visits);
          if (depth === 0 && opts.prior) u += ((opts.priorWeight ?? 0.1) * opts.prior[i]) / (ch.visits + 1);
          if (u > best) {
            best = u;
            chosen = i;
          }
        }
        child = node.children.get(keys[chosen])!;
      }
      try {
        s = applyState(s, lg[chosen]);
      } catch {
        // 确定化世界与真实局面不一致时（极少），放弃本次迭代的后续
        break;
      }
      path.push(child);
      node = child;
      depth++;
      if (untried.length) break;
    }

    s = rollout(s);
    const vec = winVector(s, stateValues(s));
    root.visits++;
    for (const nd of path) {
      nd.visits++;
      for (let p = 0; p < n; p++) nd.reward[p] += vec[p];
    }
  }

  const stats = rootKeys.map((k) => {
    const ch = root.children.get(k);
    return ch && ch.visits ? { visits: ch.visits, mean: ch.reward[me] / ch.visits } : { visits: 0, mean: 0 };
  });
  let bi = 0;
  for (let i = 1; i < stats.length; i++) {
    if (stats[i].visits > stats[bi].visits || (stats[i].visits === stats[bi].visits && stats[i].mean > stats[bi].mean)) bi = i;
  }
  return { action: legal[bi], index: bi, iterations: it, ms: now() - start, stats, winRate: stats[bi].mean };
}
