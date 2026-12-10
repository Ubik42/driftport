import {
  ALL_CARDS,
  ROLE_IDS,
  applyAction,
  createGame,
  getLegalActions,
  getPending,
  nextRandom,
  type Action,
  type Card,
  type GameState,
  type PlayerId,
  type RoleId,
} from '../index.ts';

export function newGame(n: number, seed = 1, firstKeyHolder?: number): GameState {
  return createGame({
    players: Array.from({ length: n }, (_, i) => ({ name: `P${i}`, isHuman: i === 0 })),
    seed,
    firstKeyHolder,
  });
}

/** 从牌堆/弃牌堆/各手牌中取出指定 defId 的一张牌（保持牌数守恒）。 */
export function takeCard(s: GameState, defId: string): Card {
  const pools: Card[][] = [s.deck, s.discard, ...s.players.map((p) => p.hand)];
  for (const pool of pools) {
    const i = pool.findIndex((c) => c.defId === defId);
    if (i >= 0) return pool.splice(i, 1)[0];
  }
  throw new Error(`没有可取的 ${defId}`);
}

export interface SetupOpts {
  roles: RoleId[]; // 按玩家编号
  gold?: number[];
  hands?: string[][];
  cities?: string[][];
  faceUp?: RoleId[];
}

/** 构造一局并直接让各玩家选定指定角色，返回进入行动阶段后的状态。 */
export function setupAction(opts: SetupOpts): GameState {
  const n = opts.roles.length;
  const s = newGame(n, 7, 0);
  for (const p of s.players) {
    s.deck.push(...p.hand);
    p.hand = [];
  }
  s.players.forEach((p, i) => {
    p.gold = opts.gold?.[i] ?? 0;
    for (const d of opts.cities?.[i] ?? []) p.city.push(takeCard(s, d));
    for (const d of opts.hands?.[i] ?? []) p.hand.push(takeCard(s, d));
  });
  const faceUp = opts.faceUp ?? [];
  const rest = ROLE_IDS.filter((r) => !opts.roles.includes(r) && !faceUp.includes(r));
  s.draft = {
    available: [...opts.roles, ...rest.slice(1)],
    faceUpRemoved: faceUp,
    faceDownRemoved: rest.slice(0, 1),
    pickOrder: s.players.map((p) => p.id),
    pickIndex: 0,
    history: [],
    observatorySeer: null,
  };
  let st = s;
  for (let i = 0; i < n; i++) st = act(st, { type: 'pickRole', player: i, role: opts.roles[i] });
  return st;
}

export function act(s: GameState, a: Action): GameState {
  return applyAction(s, a).state;
}

/** 用简单默认动作推进，直到轮到 pid 或游戏结束。 */
export function autoUntil(s: GameState, pid: PlayerId): GameState {
  for (let guard = 0; guard < 200; guard++) {
    const pend = getPending(s);
    if (!pend || pend.player === pid) return s;
    s = act(s, defaultAction(s, pend.player));
  }
  throw new Error('autoUntil 超出步数');
}

export function defaultAction(s: GameState, pid: PlayerId): Action {
  const legal = getLegalActions(s, pid);
  return (
    legal.find((a) => a.type === 'takeGold') ??
    legal.find((a) => a.type === 'endTurn') ??
    legal[0]
  );
}

export function randomAction(s: GameState, rng: { rngState: number }): Action {
  const pend = getPending(s)!;
  const legal = getLegalActions(s, pend.player);
  // 略偏向建造，避免随机对局拖得过长。
  const builds = legal.filter((a) => a.type === 'build');
  if (builds.length && nextRandom(rng) < 0.5) return builds[Math.floor(nextRandom(rng) * builds.length)];
  return legal[Math.floor(nextRandom(rng) * legal.length)];
}

export function totalCards(s: GameState): number {
  let n = s.deck.length + s.discard.length + (s.turn?.drawn.length ?? 0);
  for (const p of s.players) n += p.hand.length + p.city.length;
  return n;
}

export const CARD_COUNT = ALL_CARDS.length;

export function playRandomGame(n: number, seed: number, maxSteps = 20000): { state: GameState; steps: number } {
  let s = newGame(n, seed);
  const rng = { rngState: seed * 7919 + 1 };
  let steps = 0;
  while (getPending(s) && steps < maxSteps) {
    s = applyAction(s, randomAction(s, rng)).state;
    steps++;
  }
  return { state: s, steps };
}
