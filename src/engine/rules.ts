// 浮港议会 Driftport — 核心规则：建局、合法动作、动作结算、计分、快速拷贝。
import type {
  Action,
  Card,
  GameConfig,
  GameEvent,
  GameState,
  PendingDecision,
  PlayerId,
  PlayerState,
  RoleId,
  ScoreLine,
  Suit,
  TurnState,
} from './types.ts';
import { ROLE_BY_ID, ROLE_BY_ORDER, ROLE_IDS } from './data/roles.ts';
import { ALL_CARDS, BUILDING_BY_ID } from './data/buildings.ts';
import { randInt, seedToState, shuffleInPlace } from './rng.ts';

export const DEFAULT_TARGET_CITY = 7;
const BROKER_MAX = 4;
const SEIZE_MAX_COST = 3;

interface Ctx {
  s: GameState;
  ev: GameEvent[];
}

function emit(ctx: Ctx, e: GameEvent): void {
  ctx.ev.push(e);
  if (!ctx.s.logDisabled) ctx.s.log.push(e);
}

export function targetCity(s: GameState): number {
  return s.config.targetCity ?? DEFAULT_TARGET_CITY;
}

function hasMarvel(p: PlayerState, defId: string): boolean {
  const c = p.city;
  for (let i = 0; i < c.length; i++) if (c[i].defId === defId) return true;
  return false;
}

function holderOf(s: GameState, role: RoleId): PlayerState | null {
  for (const p of s.players) if (p.role === role) return p;
  return null;
}

function costOf(defId: string): number {
  return BUILDING_BY_ID[defId].cost;
}

function gainGold(ctx: Ctx, p: PlayerState, amount: number, reason: string): void {
  if (amount === 0) return;
  p.gold += amount;
  emit(ctx, { type: 'gold', player: p.id, amount, reason });
}

/** 从牌堆抽 n 张；牌堆空时把弃牌堆洗回。 */
function drawCards(ctx: Ctx, n: number): Card[] {
  const s = ctx.s;
  const out: Card[] = [];
  for (let i = 0; i < n; i++) {
    if (s.deck.length === 0) {
      if (s.discard.length === 0) break;
      s.deck = s.discard;
      s.discard = [];
      shuffleInPlace(s, s.deck);
    }
    out.push(s.deck.pop()!);
  }
  return out;
}

// ---------------------------------------------------------------- 拷贝

export function cloneState(s: GameState): GameState {
  const players: PlayerState[] = new Array(s.players.length);
  for (let i = 0; i < s.players.length; i++) {
    const p = s.players[i];
    players[i] = {
      id: p.id,
      name: p.name,
      isHuman: p.isHuman,
      gold: p.gold,
      hand: p.hand.slice(),
      city: p.city.slice(),
      role: p.role,
      revealed: p.revealed,
      completedOrder: p.completedOrder,
    };
  }
  const d = s.draft;
  const t = s.turn;
  const out: GameState = {
    config: s.config,
    round: s.round,
    phase: s.phase,
    players,
    deck: s.deck.slice(),
    discard: s.discard.slice(),
    keyHolder: s.keyHolder,
    draft: {
      available: d.available.slice(),
      faceUpRemoved: d.faceUpRemoved.slice(),
      faceDownRemoved: d.faceDownRemoved.slice(),
      pickOrder: d.pickOrder.slice(),
      pickIndex: d.pickIndex,
      history: d.history.slice(),
      observatorySeer: d.observatorySeer ?? null,
    },
    callIndex: s.callIndex,
    turn: t
      ? {
          player: t.player,
          role: t.role,
          step: t.step,
          silenced: t.silenced,
          basicDone: t.basicDone,
          buildsLeft: t.buildsLeft,
          abilityUsed: t.abilityUsed,
          incomeCollected: t.incomeCollected,
          drawn: t.drawn.slice(),
          keepCount: t.keepCount,
          windForgeUsed: t.windForgeUsed,
        }
      : null,
    silencedRole: s.silencedRole,
    brokerTarget: s.brokerTarget,
    firstCompleter: s.firstCompleter,
    rngState: s.rngState,
    log: s.logDisabled ? [] : s.log.slice(),
  };
  if (s.logDisabled) out.logDisabled = true;
  return out;
}

// ---------------------------------------------------------------- 建局与轮次

export function createGame(config: GameConfig): GameState {
  const n = config.players.length;
  if (n < 4 || n > 6) throw new Error('玩家人数须为 4–6');
  const s: GameState = {
    config,
    round: 0,
    phase: 'draft',
    players: config.players.map((p, i) => ({
      id: i,
      name: p.name,
      isHuman: p.isHuman,
      gold: 2,
      hand: [],
      city: [],
      role: null,
      revealed: false,
      completedOrder: null,
    })),
    deck: ALL_CARDS.slice(),
    discard: [],
    keyHolder: 0,
    draft: {
      available: [],
      faceUpRemoved: [],
      faceDownRemoved: [],
      pickOrder: [],
      pickIndex: 0,
      history: [],
      observatorySeer: null,
    },
    callIndex: 0,
    turn: null,
    silencedRole: null,
    brokerTarget: null,
    firstCompleter: null,
    rngState: seedToState(config.seed),
    log: [],
  };
  shuffleInPlace(s, s.deck);
  for (const p of s.players) p.hand = s.deck.splice(s.deck.length - 4, 4);
  const fk = config.firstKeyHolder;
  s.keyHolder = fk !== undefined && fk >= 0 && fk < n ? fk : randInt(s, n);
  startRound({ s, ev: [] });
  return s;
}

function startRound(ctx: Ctx): void {
  const s = ctx.s;
  const n = s.players.length;
  s.round++;
  s.phase = 'draft';
  s.turn = null;
  s.callIndex = 0;
  s.silencedRole = null;
  s.brokerTarget = null;
  for (const p of s.players) {
    p.role = null;
    p.revealed = false;
  }
  const roles = shuffleInPlace(s, ROLE_IDS.slice());
  const faceDown = [roles.pop()!];
  const faceUpCount = n === 4 ? 2 : n === 5 ? 1 : 0;
  const faceUp: RoleId[] = [];
  // 面朝上移除不能是港督：等价于在非港督中随机取。roles 已洗乱，从尾部取即可。
  for (let i = roles.length - 1; i >= 0 && faceUp.length < faceUpCount; i--) {
    if (roles[i] !== 'harbormaster') {
      faceUp.push(roles[i]);
      roles.splice(i, 1);
    }
  }
  roles.sort((a, b) => ROLE_BY_ID[a].order - ROLE_BY_ID[b].order);
  faceUp.sort((a, b) => ROLE_BY_ID[a].order - ROLE_BY_ID[b].order);
  const pickOrder: PlayerId[] = [];
  for (let i = 0; i < n; i++) pickOrder.push((s.keyHolder + i) % n);
  const kh = s.players[s.keyHolder];
  s.draft = {
    available: roles,
    faceUpRemoved: faceUp,
    faceDownRemoved: faceDown,
    pickOrder,
    pickIndex: 0,
    history: [],
    observatorySeer: hasMarvel(kh, 'tide_observatory') ? kh.id : null,
  };
  emit(ctx, { type: 'roundStart', round: s.round, keyHolder: s.keyHolder, faceUpRemoved: faceUp.slice() });
}

function advanceCall(ctx: Ctx): void {
  const s = ctx.s;
  for (;;) {
    s.callIndex++;
    if (s.callIndex > 8) {
      endRound(ctx);
      return;
    }
    const role = ROLE_BY_ORDER[s.callIndex];
    const holder = holderOf(s, role);
    if (holder) {
      startTurn(ctx, holder, role);
      return;
    }
    emit(ctx, { type: 'roleCalled', role, player: null });
  }
}

function startTurn(ctx: Ctx, p: PlayerState, role: RoleId): void {
  const s = ctx.s;
  p.revealed = true;
  const silenced = s.silencedRole === role;
  const turn: TurnState = {
    player: p.id,
    role,
    step: 'basic',
    silenced,
    basicDone: false,
    buildsLeft: role === 'engineer' && !silenced ? 2 : 1,
    abilityUsed: false,
    incomeCollected: false,
    drawn: [],
    keepCount: 0,
    windForgeUsed: false,
  };
  s.turn = turn;
  emit(ctx, { type: 'roleCalled', role, player: p.id });
  // 1. 掮客点名：揭示时立即付款（在任何收入之前）。
  if (s.brokerTarget === role) {
    const broker = holderOf(s, 'broker');
    if (broker && broker !== p) {
      const amount = Math.min(BROKER_MAX, p.gold);
      p.gold -= amount;
      broker.gold += amount;
      emit(ctx, { type: 'brokerPaid', from: p.id, to: broker.id, amount });
    }
  }
  // 2. 港督：拿钥匙（雾封也拿）。
  if (role === 'harbormaster') {
    s.keyHolder = p.id;
    emit(ctx, { type: 'keyTaken', player: p.id });
    if (!silenced) gainGold(ctx, p, 1, 'harbormaster');
  }
  // 3. 回声钟楼。
  if (ROLE_BY_ID[role].order <= 3 && hasMarvel(p, 'echo_bell')) gainGold(ctx, p, 1, 'echo_bell');
  // 4. 回合开始时的角色能力（雾封则无）。
  if (!silenced) {
    if (role === 'engineer') gainGold(ctx, p, 1, 'engineer');
    if (role === 'scholar') gainGold(ctx, p, 1, 'scholar');
    if (role === 'oracle' && p.hand.length === 0) {
      const got = drawCards(ctx, 1);
      p.hand.push(...got);
      if (got.length) emit(ctx, { type: 'drew', player: p.id, count: got.length, reason: 'oracle' });
    }
    if (role === 'mistwalker' || role === 'broker') turn.step = 'announce';
  }
}

function endRound(ctx: Ctx): void {
  const s = ctx.s;
  s.turn = null;
  for (const p of s.players) {
    if (p.gold === 0 && hasMarvel(p, 'wanderer_inn')) gainGold(ctx, p, 1, 'wanderer_inn');
  }
  if (s.players.some((p) => p.completedOrder !== null)) {
    s.phase = 'gameOver';
    emit(ctx, { type: 'gameOver', scores: scoreGame(s) });
    return;
  }
  startRound(ctx);
}

// ---------------------------------------------------------------- 查询

export function getPending(s: GameState): PendingDecision | null {
  if (s.phase === 'gameOver') return null;
  if (s.phase === 'draft') {
    return { player: s.draft.pickOrder[s.draft.pickIndex], phase: 'draft', step: 'pick' };
  }
  const t = s.turn;
  if (!t) return null;
  return { player: t.player, phase: 'action', step: t.step };
}

/** 颜色收入数额（金币或抽牌张数）。雾封或无颜色角色为 0。 */
export function incomeAmount(_s: GameState, p: PlayerState, role: RoleId, silenced: boolean): number {
  if (silenced) return 0;
  const suit = ROLE_BY_ID[role].suit;
  if (!suit) return 0;
  return countSuit(p, suit);
}

function countSuit(p: PlayerState, suit: Suit): number {
  let n = 0;
  for (const c of p.city) {
    const d = BUILDING_BY_ID[c.defId];
    if (d.suit === suit || c.defId === 'sky_lighthouse') n++;
  }
  return n;
}

/** 本回合建造该牌的实际费用。 */
export function buildCost(s: GameState, defId: string): number {
  const base = costOf(defId);
  const t = s.turn;
  if (t && t.role === 'engineer' && !t.silenced) return Math.max(1, base - 1);
  return base;
}

function canBuild(s: GameState, p: PlayerState, c: Card): boolean {
  if (p.gold < buildCost(s, c.defId)) return false;
  for (const x of p.city) if (x.defId === c.defId) return false;
  return true;
}

function seizeImmune(s: GameState, target: PlayerState): boolean {
  return target.role === 'oracle' && target.revealed && s.silencedRole !== 'oracle';
}

function combos(arr: Card[], k: number): number[][] {
  const out: number[][] = [];
  const cur: number[] = [];
  const rec = (start: number) => {
    if (cur.length === k) {
      out.push(cur.slice());
      return;
    }
    for (let i = start; i < arr.length; i++) {
      cur.push(arr[i].uid);
      rec(i + 1);
      cur.pop();
    }
  };
  rec(0);
  return out;
}

export function getLegalActions(s: GameState, player: PlayerId): Action[] {
  const pend = getPending(s);
  if (!pend || pend.player !== player) return [];
  const out: Action[] = [];
  if (s.phase === 'draft') {
    for (const role of s.draft.available) out.push({ type: 'pickRole', player, role });
    return out;
  }
  const t = s.turn!;
  const p = s.players[player];
  switch (t.step) {
    case 'announce': {
      if (t.role === 'mistwalker') {
        for (let o = 2; o <= 8; o++) {
          const r = ROLE_BY_ORDER[o];
          if (!s.draft.faceUpRemoved.includes(r)) out.push({ type: 'announceSilence', player, target: r });
        }
      } else {
        for (let o = 3; o <= 8; o++) {
          const r = ROLE_BY_ORDER[o];
          if (r !== s.silencedRole && !s.draft.faceUpRemoved.includes(r))
            out.push({ type: 'announceBroker', player, target: r });
        }
      }
      return out;
    }
    case 'basic':
      out.push({ type: 'takeGold', player }, { type: 'drawCards', player });
      return out;
    case 'drawKeep':
      for (const uids of combos(t.drawn, t.keepCount)) out.push({ type: 'keepCards', player, uids });
      return out;
    case 'cartographerKeep':
      for (let k = 0; k <= t.drawn.length; k++)
        for (const uids of combos(t.drawn, k)) out.push({ type: 'keepCards', player, uids });
      return out;
    case 'main': {
      if (t.buildsLeft > 0) {
        for (const c of p.hand) if (canBuild(s, p, c)) out.push({ type: 'build', player, uid: c.uid });
      }
      if (!t.incomeCollected && incomeAmount(s, p, t.role, t.silenced) > 0)
        out.push({ type: 'collectIncome', player });
      if (!t.abilityUsed && !t.silenced) {
        if (t.role === 'cartographer') {
          out.push({ type: 'cartographerDraw', player });
          if (p.hand.length > 0) {
            for (const q of s.players)
              if (q.id !== player && q.hand.length > 0) out.push({ type: 'cartographerSwap', player, target: q.id });
          }
        } else if (t.role === 'warden') {
          const tc = targetCity(s);
          for (const q of s.players) {
            if (q.id === player || q.city.length >= tc || seizeImmune(s, q)) continue;
            for (const c of q.city) {
              const cost = costOf(c.defId);
              if (cost <= SEIZE_MAX_COST && c.defId !== 'storm_bastion' && p.gold >= cost - 1)
                out.push({ type: 'wardenSeize', player, target: q.id, uid: c.uid });
            }
          }
        }
      }
      if (!t.windForgeUsed && p.gold >= 1 && hasMarvel(p, 'wind_forge')) out.push({ type: 'windForge', player });
      out.push({ type: 'endTurn', player });
      return out;
    }
  }
  return out;
}

// ---------------------------------------------------------------- 动作结算

function fail(msg: string): never {
  throw new Error(`非法动作：${msg}`);
}

export function applyAction(state: GameState, action: Action): { state: GameState; events: GameEvent[] } {
  const pend = getPending(state);
  if (!pend) fail('游戏已结束');
  if (pend.player !== action.player) fail(`当前应由玩家 ${pend.player} 行动`);
  const s = cloneState(state);
  const ctx: Ctx = { s, ev: [] };
  const p = s.players[action.player];

  if (s.phase === 'draft') {
    if (action.type !== 'pickRole') fail('选角阶段只能选角');
    doPick(ctx, p, action.role);
    return { state: s, events: ctx.ev };
  }

  const t = s.turn!;
  switch (action.type) {
    case 'announceSilence': {
      if (t.step !== 'announce' || t.role !== 'mistwalker') fail('不能宣告雾封');
      const o = ROLE_BY_ID[action.target]?.order ?? 0;
      if (o < 2 || o > 8) fail('雾封目标须为钟序 2–8');
      s.silencedRole = action.target;
      emit(ctx, { type: 'silenced', by: p.id, target: action.target });
      t.abilityUsed = true;
      const got = drawCards(ctx, 1);
      p.hand.push(...got);
      if (got.length) emit(ctx, { type: 'drew', player: p.id, count: got.length, reason: 'mistwalker' });
      t.step = 'basic';
      break;
    }
    case 'announceBroker': {
      if (t.step !== 'announce' || t.role !== 'broker') fail('不能宣告掮客目标');
      const o = ROLE_BY_ID[action.target]?.order ?? 0;
      if (o < 3 || o > 8) fail('掮客目标须为钟序 3–8');
      if (action.target === s.silencedRole) fail('不能点名被雾封的角色');
      s.brokerTarget = action.target;
      emit(ctx, { type: 'brokerMarked', by: p.id, target: action.target });
      t.abilityUsed = true;
      t.step = 'basic';
      break;
    }
    case 'takeGold': {
      if (t.step !== 'basic') fail('不在基础行动步骤');
      t.basicDone = true;
      t.step = 'main';
      gainGold(ctx, p, hasMarvel(p, 'cloud_mint') ? 3 : 2, 'basic');
      break;
    }
    case 'drawCards': {
      if (t.step !== 'basic') fail('不在基础行动步骤');
      const scholar = t.role === 'scholar' && !t.silenced;
      const n = (scholar ? 3 : 2) + (hasMarvel(p, 'star_archive') ? 1 : 0);
      const got = drawCards(ctx, n);
      t.basicDone = true;
      t.drawn = got;
      t.keepCount = Math.min((scholar ? 2 : 1) + (hasMarvel(p, 'star_archive') ? 1 : 0), got.length);
      t.step = got.length > 0 ? 'drawKeep' : 'main';
      emit(ctx, { type: 'drew', player: p.id, count: got.length, reason: 'basic' });
      break;
    }
    case 'keepCards': {
      if (t.step !== 'drawKeep' && t.step !== 'cartographerKeep') fail('当前无可保留的牌');
      const uids = action.uids;
      if (new Set(uids).size !== uids.length) fail('保留的牌重复');
      if (t.step === 'drawKeep' && uids.length !== t.keepCount) fail(`须保留 ${t.keepCount} 张`);
      const kept: Card[] = [];
      const rest: Card[] = [];
      for (const c of t.drawn) (uids.includes(c.uid) ? kept : rest).push(c);
      if (kept.length !== uids.length) fail('保留的牌不在候选中');
      p.hand.push(...kept);
      s.discard.push(...rest);
      emit(ctx, { type: 'kept', player: p.id, count: kept.length });
      if (t.step === 'cartographerKeep') gainGold(ctx, p, Math.min(1, rest.length), 'cartographer');
      t.drawn = [];
      t.keepCount = 0;
      t.step = 'main';
      break;
    }
    case 'build': {
      if (t.step !== 'main') fail('不在主步骤');
      if (t.buildsLeft <= 0) fail('本回合建造次数已用完');
      const idx = p.hand.findIndex((c) => c.uid === action.uid);
      if (idx < 0) fail('手牌中没有这张牌');
      const card = p.hand[idx];
      if (!canBuild(s, p, card)) fail('金币不足或城区已有同名建筑');
      const cost = buildCost(s, card.defId);
      p.hand.splice(idx, 1);
      p.city.push(card);
      p.gold -= cost;
      t.buildsLeft--;
      emit(ctx, { type: 'built', player: p.id, card, cost });
      if (card.defId === 'mirror_garden' && s.discard.length > 0) {
        p.hand.push(s.discard.pop()!);
        emit(ctx, { type: 'drew', player: p.id, count: 1, reason: 'mirror_garden' });
      }
      if (p.completedOrder === null && p.city.length >= targetCity(s)) {
        let order = 1;
        for (const q of s.players) if (q.completedOrder !== null) order++;
        p.completedOrder = order;
        if (s.firstCompleter === null) s.firstCompleter = p.id;
        emit(ctx, { type: 'cityComplete', player: p.id, order });
      }
      break;
    }
    case 'collectIncome': {
      if (t.step !== 'main') fail('不在主步骤');
      if (t.incomeCollected) fail('已收取颜色收入');
      if (t.silenced) fail('被雾封，没有颜色收入');
      collectIncome(ctx, p, t);
      break;
    }
    case 'cartographerDraw': {
      if (t.step !== 'main' || t.role !== 'cartographer' || t.abilityUsed || t.silenced) fail('不能使用织图师能力');
      t.abilityUsed = true;
      const got = drawCards(ctx, 3);
      emit(ctx, { type: 'drew', player: p.id, count: got.length, reason: 'cartographer' });
      if (got.length > 0) {
        t.drawn = got;
        t.step = 'cartographerKeep';
      }
      break;
    }
    case 'cartographerSwap': {
      if (t.step !== 'main' || t.role !== 'cartographer' || t.abilityUsed || t.silenced) fail('不能使用织图师能力');
      const q = s.players[action.target];
      if (!q || q.id === p.id) fail('交换目标无效');
      if (q.hand.length === 0 || p.hand.length === 0) fail('交换双方都须有手牌');
      t.abilityUsed = true;
      const i = randInt(s, p.hand.length);
      const j = randInt(s, q.hand.length);
      const a = p.hand[i];
      p.hand[i] = q.hand[j];
      q.hand[j] = a;
      emit(ctx, { type: 'swapped', a: p.id, b: q.id });
      break;
    }
    case 'wardenSeize': {
      if (t.step !== 'main' || t.role !== 'warden' || t.abilityUsed || t.silenced) fail('不能征调');
      const q = s.players[action.target];
      if (!q || q.id === p.id) fail('征调目标无效');
      if (q.city.length >= targetCity(s)) fail('不能征调已完成城区的玩家');
      if (seizeImmune(s, q)) fail('风祭司本轮免疫征调');
      const idx = q.city.findIndex((c) => c.uid === action.uid);
      if (idx < 0) fail('目标城区没有这座建筑');
      const card = q.city[idx];
      const cost = costOf(card.defId);
      if (cost > SEIZE_MAX_COST || card.defId === 'storm_bastion') fail('该建筑不能被征调');
      const paid = cost - 1;
      if (p.gold < paid) fail('金币不足');
      t.abilityUsed = true;
      p.gold -= paid;
      q.city.splice(idx, 1);
      s.discard.push(card);
      emit(ctx, { type: 'seized', by: p.id, target: q.id, card, paid });
      break;
    }
    case 'windForge': {
      if (t.step !== 'main' || t.windForgeUsed || !hasMarvel(p, 'wind_forge') || p.gold < 1) fail('不能使用风之熔炉');
      t.windForgeUsed = true;
      p.gold -= 1;
      emit(ctx, { type: 'gold', player: p.id, amount: -1, reason: 'wind_forge' });
      const got = drawCards(ctx, 3);
      p.hand.push(...got);
      emit(ctx, { type: 'drew', player: p.id, count: got.length, reason: 'wind_forge' });
      break;
    }
    case 'endTurn': {
      if (t.step !== 'main') fail('当前不能结束回合');
      if (!t.incomeCollected && !t.silenced && incomeAmount(s, p, t.role, false) > 0) collectIncome(ctx, p, t);
      emit(ctx, { type: 'turnEnd', player: p.id });
      s.turn = null;
      advanceCall(ctx);
      break;
    }
    default:
      fail(`动作 ${action.type} 不适用于当前阶段`);
  }
  return { state: s, events: ctx.ev };
}

function doPick(ctx: Ctx, p: PlayerState, role: RoleId): void {
  const s = ctx.s;
  const d = s.draft;
  const idx = d.available.indexOf(role);
  if (idx < 0) fail('该角色不可选');
  d.history.push({ player: p.id, availableCount: d.available.length });
  d.available.splice(idx, 1);
  p.role = role;
  emit(ctx, { type: 'rolePicked', player: p.id, role, private: true });
  emit(ctx, { type: 'rolePickedPublic', player: p.id, availableCount: d.available.length + 1 });
  d.pickIndex++;
  if (d.pickIndex >= s.players.length) {
    // 剩余未选角色面朝下移除（6 人局即"最后一人二选一，另一张面朝下"）。
    d.faceDownRemoved.push(...d.available);
    d.available = [];
    s.phase = 'action';
    s.callIndex = 0;
    advanceCall(ctx);
  }
}

function collectIncome(ctx: Ctx, p: PlayerState, t: TurnState): void {
  const s = ctx.s;
  t.incomeCollected = true;
  const n = incomeAmount(s, p, t.role, t.silenced);
  if (n <= 0) return;
  if (t.role === 'scholar') {
    const got = drawCards(ctx, n);
    p.hand.push(...got);
    emit(ctx, { type: 'drew', player: p.id, count: got.length, reason: 'income' });
  } else {
    gainGold(ctx, p, n, 'income');
  }
}

// ---------------------------------------------------------------- 计分

const BASE_SUITS: Suit[] = ['trade', 'shrine', 'academy', 'guard'];

export function scoreGame(s: GameState): ScoreLine[] {
  const lines: ScoreLine[] = s.players.map((p) => {
    let buildings = 0;
    let marvels = 0;
    let lowCost = 0;
    const suits = new Set<Suit>();
    let lighthouse = false;
    for (const c of p.city) {
      const d = BUILDING_BY_ID[c.defId];
      buildings += d.cost;
      if (d.cost <= 2) lowCost++;
      if (c.defId === 'sky_lighthouse') lighthouse = true;
      else suits.add(d.suit);
    }
    let missing = 0;
    for (const su of BASE_SUITS) if (!suits.has(su)) missing++;
    if (!suits.has('marvel')) missing++;
    const fiveSuits = missing === 0 || (missing === 1 && lighthouse) ? 3 : 0;
    const completion = p.completedOrder === 1 ? 4 : p.completedOrder !== null ? 2 : 0;
    if (hasMarvel(p, 'drift_dock')) marvels += lowCost;
    if (hasMarvel(p, 'mirror_garden')) marvels += 1;
    if (hasMarvel(p, 'gilded_gate')) marvels += 2;
    if (hasMarvel(p, 'storm_bastion')) marvels += 1;
    if (hasMarvel(p, 'tide_observatory')) marvels += 1;
    if (hasMarvel(p, 'sunken_vault')) marvels += Math.min(3, Math.floor(p.gold / 3));
    return {
      player: p.id,
      buildings,
      fiveSuits,
      completion,
      marvels,
      total: buildings + fiveSuits + completion + marvels,
      rank: 0,
    };
  });
  const roleOrder = (id: PlayerId) => {
    const r = s.players[id].role;
    return r ? ROLE_BY_ID[r].order : 0;
  };
  const sorted = lines.slice().sort((a, b) => b.total - a.total || roleOrder(b.player) - roleOrder(a.player));
  sorted.forEach((l, i) => (l.rank = i + 1));
  return lines;
}
