// 浮港议会 Driftport — 引擎共享契约。
// 引擎、AI、UI 三方都只依赖本文件与 src/engine/index.ts 导出的函数。
// 修改本文件需要同步通知其他模块。规则细节见 docs/SPEC.md。

export type PlayerId = number; // 0..n-1，座位顺序即顺时针

export type Suit = 'trade' | 'shrine' | 'academy' | 'guard' | 'marvel';

export type RoleId =
  | 'mistwalker'
  | 'broker'
  | 'cartographer'
  | 'harbormaster'
  | 'oracle'
  | 'scholar'
  | 'engineer'
  | 'warden';

export interface RoleDef {
  id: RoleId;
  order: number; // 钟序 1..8
  name: string; // 中文名
  nameEn: string;
  suit?: Suit; // 颜色收入对应色
  text: string; // 能力说明（中文）
}

export type MarvelId =
  | 'sky_lighthouse'
  | 'cloud_mint'
  | 'star_archive'
  | 'storm_bastion'
  | 'drift_dock'
  | 'echo_bell'
  | 'mirror_garden'
  | 'wind_forge'
  | 'tide_observatory'
  | 'gilded_gate'
  | 'wanderer_inn'
  | 'sunken_vault';

/** 建筑种类定义（静态数据）。 */
export interface BuildingDef {
  id: string; // 如 'trade_market'、'sky_lighthouse'
  name: string;
  nameEn: string;
  suit: Suit;
  cost: number;
  copies: number;
  marvel?: MarvelId;
  text?: string; // 奇观效果说明
}

/** 一张具体的牌（牌堆中的实例）。 */
export interface Card {
  uid: number; // 全局唯一
  defId: string; // -> BuildingDef.id
}

export interface PlayerState {
  id: PlayerId;
  name: string;
  isHuman: boolean;
  gold: number;
  hand: Card[];
  city: Card[];
  role: RoleId | null; // 本轮选中的角色（选角阶段对他人隐藏）
  revealed: boolean; // 本轮角色是否已揭示
  completedOrder: number | null; // 第几个完成 7 座（1 = 首个）
}

export type Phase = 'draft' | 'action' | 'gameOver';

/** 当前回合内的子步骤，用于驱动 getLegalActions。 */
export type TurnStep =
  | 'announce' // 雾行者/掮客须先宣告目标
  | 'basic' // 选择基础行动
  | 'drawKeep' // 抽牌后挑选保留
  | 'main' // 可建造、可用能力、可收颜色收入、可结束
  | 'cartographerKeep'; // 织图师 (a) 选保留

export interface DraftState {
  available: RoleId[]; // 当前可选（只对当前选择者可见）
  faceUpRemoved: RoleId[];
  faceDownRemoved: RoleId[]; // 隐藏信息
  pickOrder: PlayerId[]; // 本轮选角顺序
  pickIndex: number;
  /** 每次选择发生时剩余可选牌的数量（公开信息，供推断）。 */
  history: { player: PlayerId; availableCount: number }[];
  /** 本轮可借潮汐天文台查看面朝下角色的玩家（选角开始时确定）。可选，向后兼容。 */
  observatorySeer?: PlayerId | null;
}

export interface TurnState {
  player: PlayerId;
  role: RoleId;
  step: TurnStep;
  silenced: boolean;
  basicDone: boolean;
  buildsLeft: number;
  abilityUsed: boolean;
  incomeCollected: boolean;
  drawn: Card[]; // drawKeep / cartographerKeep 时的候选牌
  keepCount: number; // drawKeep 时需保留的张数
  windForgeUsed: boolean;
}

export interface GameConfig {
  players: { name: string; isHuman: boolean }[]; // 4..6
  seed: number;
  firstKeyHolder?: PlayerId;
  targetCity?: number; // 默认 7
}

export interface GameState {
  config: GameConfig;
  round: number; // 从 1 开始
  phase: Phase;
  players: PlayerState[];
  deck: Card[]; // 顶在末尾（pop）
  discard: Card[];
  keyHolder: PlayerId;
  draft: DraftState;
  callIndex: number; // 行动阶段当前呼叫到的钟序 1..8
  turn: TurnState | null;
  silencedRole: RoleId | null; // 雾行者宣告
  brokerTarget: RoleId | null; // 掮客宣告
  firstCompleter: PlayerId | null;
  rngState: number; // 种子随机数状态（引擎内部推进）
  log: GameEvent[]; // 全量事件（含私密，UI 需过滤）
  /** 为 true 时 applyAction 不向 log 追加事件（determinize 产出的状态默认开启，供 ISMCTS 提速）。 */
  logDisabled?: boolean;
}

// ---------- 动作 ----------

export type Action =
  | { type: 'pickRole'; player: PlayerId; role: RoleId }
  | { type: 'announceSilence'; player: PlayerId; target: RoleId }
  | { type: 'announceBroker'; player: PlayerId; target: RoleId }
  | { type: 'takeGold'; player: PlayerId }
  | { type: 'drawCards'; player: PlayerId }
  | { type: 'keepCards'; player: PlayerId; uids: number[] } // drawKeep / cartographerKeep
  | { type: 'build'; player: PlayerId; uid: number }
  | { type: 'collectIncome'; player: PlayerId }
  | { type: 'cartographerDraw'; player: PlayerId } // 能力 (a)
  | { type: 'cartographerSwap'; player: PlayerId; target: PlayerId } // 能力 (b)
  | { type: 'wardenSeize'; player: PlayerId; target: PlayerId; uid: number }
  | { type: 'windForge'; player: PlayerId }
  | { type: 'endTurn'; player: PlayerId };

export type ActionType = Action['type'];

/** 当前需要谁做什么决定。draft 阶段为当前选角者；action 阶段为当前回合玩家。 */
export interface PendingDecision {
  player: PlayerId;
  phase: Phase;
  step: TurnStep | 'pick';
}

// ---------- 事件（用于日志、动画、AI 推断、NPC 台词触发） ----------

export type GameEvent =
  | { type: 'roundStart'; round: number; keyHolder: PlayerId; faceUpRemoved: RoleId[] }
  | { type: 'rolePicked'; player: PlayerId; role: RoleId; private: true } // 只对本人可见
  | { type: 'rolePickedPublic'; player: PlayerId; availableCount: number }
  | { type: 'roleCalled'; role: RoleId; player: PlayerId | null }
  | { type: 'silenced'; by: PlayerId; target: RoleId }
  | { type: 'brokerMarked'; by: PlayerId; target: RoleId }
  | { type: 'brokerPaid'; from: PlayerId; to: PlayerId; amount: number }
  | { type: 'gold'; player: PlayerId; amount: number; reason: string }
  | { type: 'drew'; player: PlayerId; count: number; reason: string }
  | { type: 'kept'; player: PlayerId; count: number }
  | { type: 'built'; player: PlayerId; card: Card; cost: number }
  | { type: 'seized'; by: PlayerId; target: PlayerId; card: Card; paid: number }
  | { type: 'swapped'; a: PlayerId; b: PlayerId }
  | { type: 'keyTaken'; player: PlayerId }
  | { type: 'cityComplete'; player: PlayerId; order: number }
  | { type: 'turnEnd'; player: PlayerId }
  | { type: 'gameOver'; scores: ScoreLine[] };

export interface ScoreLine {
  player: PlayerId;
  buildings: number;
  fiveSuits: number;
  completion: number;
  marvels: number;
  total: number;
  rank: number;
}

// ---------- 玩家视角（隐藏信息过滤后） ----------

export interface OpponentView {
  id: PlayerId;
  name: string;
  isHuman: boolean;
  gold: number;
  handCount: number;
  city: Card[];
  revealedRole: RoleId | null; // 已揭示才可见
  completedOrder: number | null;
}

export interface PlayerView {
  me: PlayerId;
  round: number;
  phase: Phase;
  self: PlayerState;
  opponents: OpponentView[]; // 不含自己，按座位顺序
  deckCount: number;
  discardTop: Card | null;
  keyHolder: PlayerId;
  draft: {
    available: RoleId[] | null; // 仅轮到自己选角时可见
    faceUpRemoved: RoleId[];
    faceDownSeen: RoleId[]; // 潮汐天文台可见时填充
    pickOrder: PlayerId[];
    pickIndex: number;
    history: { player: PlayerId; availableCount: number }[];
    /** 本轮自己选角时看到的可选角色（含自己选中的那张）；尚未选角时为 null。 */
    seenAtPick?: RoleId[] | null;
  };
  callIndex: number;
  turn: TurnState | null; // 他人回合时 drawn 置空
  silencedRole: RoleId | null;
  brokerTarget: RoleId | null;
  events: GameEvent[]; // 已过滤私密事件
  /** 弃牌堆张数（公开）。 */
  discardCount?: number;
  /** 他人回合中候选牌（turn.drawn）的张数，内容隐藏。 */
  turnDrawnCount?: number;
  /** 完成城区所需建筑数。 */
  targetCity?: number;
}
