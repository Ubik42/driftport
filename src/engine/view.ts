// 隐藏信息过滤（getView）与按视角随机补全（determinize）。
import type { Card, GameEvent, GameState, PlayerId, PlayerState, PlayerView, RoleId } from './types.ts';
import { ROLE_BY_ID, ROLE_IDS } from './data/roles.ts';
import { ALL_CARDS } from './data/buildings.ts';
import { seedToState, shuffleInPlace, type RngHolder } from './rng.ts';
import { DEFAULT_TARGET_CITY } from './rules.ts';

function filterEvents(log: GameEvent[], me: PlayerId): GameEvent[] {
  const out: GameEvent[] = [];
  for (const e of log) {
    if (e.type === 'rolePicked' && e.player !== me) continue;
    out.push(e);
  }
  return out;
}

/** 本轮 me 选角时看到的可选角色；尚未轮到/未选则为 null。 */
function computeSeenAtPick(s: GameState, me: PlayerId): RoleId[] | null {
  const d = s.draft;
  const myIdx = d.pickOrder.indexOf(me);
  if (myIdx < 0) return null;
  if (s.phase === 'draft' && myIdx > d.pickIndex) return null;
  if (s.phase === 'draft' && myIdx === d.pickIndex) return d.available.slice();
  const excluded = new Set<RoleId>(d.faceUpRemoved);
  excluded.add(d.faceDownRemoved[0]);
  for (let i = 0; i < myIdx; i++) {
    const r = s.players[d.pickOrder[i]].role;
    if (r) excluded.add(r);
  }
  return ROLE_IDS.filter((r) => !excluded.has(r));
}

export function getView(s: GameState, me: PlayerId): PlayerView {
  const selfP = s.players[me];
  const self: PlayerState = {
    ...selfP,
    hand: selfP.hand.slice(),
    city: selfP.city.slice(),
  };
  const opponents = s.players
    .filter((p) => p.id !== me)
    .map((p) => ({
      id: p.id,
      name: p.name,
      isHuman: p.isHuman,
      gold: p.gold,
      handCount: p.hand.length,
      city: p.city.slice(),
      revealedRole: p.revealed ? p.role : null,
      completedOrder: p.completedOrder,
    }));
  const d = s.draft;
  const myPick = s.phase === 'draft' && d.pickOrder[d.pickIndex] === me;
  const seer = d.observatorySeer === me;
  const t = s.turn;
  const ownTurn = t !== null && t.player === me;
  return {
    me,
    round: s.round,
    phase: s.phase,
    self,
    opponents,
    deckCount: s.deck.length,
    discardTop: s.discard.length ? s.discard[s.discard.length - 1] : null,
    keyHolder: s.keyHolder,
    draft: {
      available: myPick ? d.available.slice() : null,
      faceUpRemoved: d.faceUpRemoved.slice(),
      faceDownSeen: seer && d.faceDownRemoved.length ? [d.faceDownRemoved[0]] : [],
      pickOrder: d.pickOrder.slice(),
      pickIndex: d.pickIndex,
      history: d.history.map((h) => ({ ...h })),
      seenAtPick: computeSeenAtPick(s, me),
    },
    callIndex: s.callIndex,
    turn: t ? { ...t, drawn: ownTurn ? t.drawn.slice() : [] } : null,
    silencedRole: s.silencedRole,
    brokerTarget: s.brokerTarget,
    events: filterEvents(s.log, me),
    discardCount: s.discard.length,
    turnDrawnCount: t ? t.drawn.length : 0,
    targetCity: s.config.targetCity ?? DEFAULT_TARGET_CITY,
  };
}

// ---------------------------------------------------------------- determinize

interface Slot {
  kind: 'player' | 'faceDown' | 'available';
  player?: PlayerId;
  allowed: (r: RoleId) => boolean;
}

function assignRoles(rng: RngHolder, roles: RoleId[], slots: Slot[]): RoleId[] | null {
  // 约束最多的槽先填；随机回溯。规模 ≤ 8，代价可忽略。
  const order = slots
    .map((sl, i) => ({ i, n: roles.filter(sl.allowed).length }))
    .sort((a, b) => a.n - b.n)
    .map((x) => x.i);
  const result: RoleId[] = new Array(slots.length);
  const used = new Array<boolean>(roles.length).fill(false);
  const rec = (k: number): boolean => {
    if (k === order.length) return true;
    const sl = slots[order[k]];
    const cand: number[] = [];
    for (let i = 0; i < roles.length; i++) if (!used[i] && sl.allowed(roles[i])) cand.push(i);
    shuffleInPlace(rng, cand);
    for (const i of cand) {
      used[i] = true;
      result[order[k]] = roles[i];
      if (rec(k + 1)) return true;
      used[i] = false;
    }
    return false;
  };
  return rec(0) ? result : null;
}

/**
 * 按 view 的视角构造一个完整状态：已知信息照抄，未知信息（他人手牌、牌堆与弃牌堆内容/顺序、
 * 未揭示角色、面朝下移除牌、他人回合的候选牌）随机补全且满足公开约束。
 * 返回的状态 logDisabled = true，log 为空。
 */
export function determinize(view: PlayerView, seed: number): GameState {
  const rng: RngHolder = { rngState: seedToState(seed ^ 0x5bd1e995) };
  const me = view.me;
  const n = view.opponents.length + 1;
  const phase = view.phase;

  // ---------- 角色 ----------
  const roleOf: (RoleId | null)[] = new Array(n).fill(null);
  roleOf[me] = view.self.role;
  for (const o of view.opponents) if (o.revealedRole) roleOf[o.id] = o.revealedRole;

  const vd = view.draft;
  const knownAvailable = vd.available;
  const faceUp = vd.faceUpRemoved;
  const fdSeen = vd.faceDownSeen;
  const picked = (pid: PlayerId) => {
    if (phase !== 'draft') return true;
    const idx = vd.pickOrder.indexOf(pid);
    return idx >= 0 && idx < vd.pickIndex;
  };
  const faceDownTotal = phase === 'draft' ? 1 : 8 - faceUp.length - n;
  const availableCount = phase === 'draft' ? 8 - faceUp.length - 1 - vd.pickIndex : 0;

  const known = new Set<RoleId>(faceUp);
  for (const r of roleOf) if (r) known.add(r);
  for (const r of fdSeen) known.add(r);
  if (knownAvailable) for (const r of knownAvailable) known.add(r);
  const unknownRoles = ROLE_IDS.filter((r) => !known.has(r));

  const mySeen = knownAvailable ?? vd.seenAtPick ?? null;
  const myIdx = vd.pickOrder.indexOf(me);
  const myRole = view.self.role;
  const callIdx = view.callIndex;
  const inAction = phase === 'action';

  const slots: Slot[] = [];
  for (const o of view.opponents) {
    if (roleOf[o.id] || !picked(o.id)) continue;
    const idx = vd.pickOrder.indexOf(o.id);
    const before = idx < myIdx;
    slots.push({
      kind: 'player',
      player: o.id,
      allowed: (r) => {
        if (inAction && ROLE_BY_ID[r].order <= callIdx) return false;
        if (phase === 'gameOver') return true;
        if (mySeen) {
          const inSeen = mySeen.includes(r);
          if (before) return !inSeen;
          return inSeen && r !== myRole;
        }
        return true;
      },
    });
  }
  for (let i = fdSeen.length; i < faceDownTotal; i++) slots.push({ kind: 'faceDown', allowed: () => true });
  if (!knownAvailable) {
    for (let i = 0; i < availableCount; i++) {
      slots.push({
        kind: 'available',
        allowed: (r) => (mySeen && myIdx < vd.pickIndex ? mySeen.includes(r) && r !== myRole : true),
      });
    }
  }
  let assigned = assignRoles(rng, unknownRoles, slots);
  if (!assigned || unknownRoles.length !== slots.length) {
    assigned = shuffleInPlace(rng, unknownRoles.slice());
  }
  const faceDown: RoleId[] = fdSeen.slice();
  const available: RoleId[] = knownAvailable ? knownAvailable.slice() : [];
  slots.forEach((sl, i) => {
    const r = assigned![i];
    if (r === undefined) return;
    if (sl.kind === 'player') roleOf[sl.player!] = r;
    else if (sl.kind === 'faceDown') faceDown.push(r);
    else available.push(r);
  });
  available.sort((a, b) => ROLE_BY_ID[a].order - ROLE_BY_ID[b].order);

  // ---------- 牌 ----------
  const knownUids = new Set<number>();
  for (const c of view.self.hand) knownUids.add(c.uid);
  for (const c of view.self.city) knownUids.add(c.uid);
  for (const o of view.opponents) for (const c of o.city) knownUids.add(c.uid);
  if (view.discardTop) knownUids.add(view.discardTop.uid);
  const ownTurn = view.turn !== null && view.turn.player === me;
  if (view.turn && ownTurn) for (const c of view.turn.drawn) knownUids.add(c.uid);
  const pool: Card[] = [];
  for (const c of ALL_CARDS) if (!knownUids.has(c.uid)) pool.push(c);
  shuffleInPlace(rng, pool);
  const take = (k: number): Card[] => pool.splice(pool.length - Math.min(k, pool.length), Math.min(k, pool.length));

  const players: PlayerState[] = new Array(n);
  players[me] = {
    ...view.self,
    hand: view.self.hand.slice(),
    city: view.self.city.slice(),
    role: roleOf[me],
  };
  for (const o of view.opponents) {
    players[o.id] = {
      id: o.id,
      name: o.name,
      isHuman: o.isHuman,
      gold: o.gold,
      hand: take(o.handCount),
      city: o.city.slice(),
      role: roleOf[o.id],
      revealed: o.revealedRole !== null,
      completedOrder: o.completedOrder,
    };
  }
  let turn = view.turn ? { ...view.turn, drawn: view.turn.drawn.slice() } : null;
  if (turn && !ownTurn) turn.drawn = take(view.turnDrawnCount ?? 0);
  const discardCount = view.discardCount ?? (view.discardTop ? 1 : 0);
  const discard: Card[] = take(Math.max(0, discardCount - (view.discardTop ? 1 : 0)));
  if (view.discardTop) discard.push(view.discardTop);
  const deck = pool; // 剩余全部入牌堆，已洗乱

  let firstCompleter: PlayerId | null = null;
  for (const p of players) if (p.completedOrder === 1) firstCompleter = p.id;

  return {
    config: {
      players: players.map((p) => ({ name: p.name, isHuman: p.isHuman })),
      seed,
      targetCity: view.targetCity ?? DEFAULT_TARGET_CITY,
    },
    round: view.round,
    phase,
    players,
    deck,
    discard,
    keyHolder: view.keyHolder,
    draft: {
      available,
      faceUpRemoved: faceUp.slice(),
      faceDownRemoved: faceDown,
      pickOrder: vd.pickOrder.slice(),
      pickIndex: vd.pickIndex,
      history: vd.history.map((h) => ({ ...h })),
      observatorySeer: fdSeen.length ? me : null,
    },
    callIndex: view.callIndex,
    turn,
    silencedRole: view.silencedRole,
    brokerTarget: view.brokerTarget,
    firstCompleter,
    rngState: rng.rngState,
    log: [],
    logDisabled: true,
  };
}
