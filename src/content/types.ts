// NPC 人设契约。内容模块（src/content）提供数据，AI 模块读取 traits，UI 读取展示字段。

export type LineTrigger =
  | 'gameStart'
  | 'pickRole' // 自己选完角色（不暴露角色）
  | 'reveal' // 揭示角色
  | 'silenced' // 被雾封
  | 'silenceOther' // 雾封别人
  | 'robbed' // 被掮客收钱
  | 'robOther' // 掮客收到钱
  | 'seized' // 建筑被征调
  | 'seizeOther' // 征调别人
  | 'buildBig' // 建造费用 ≥5 或奇观
  | 'cityComplete' // 自己完成城区
  | 'opponentLeading' // 有人领先很多
  | 'win'
  | 'lose'
  | 'taunt' // 闲聊挑衅
  | 'idle';

export interface PersonaTraits {
  aggression: number; // 0..1 倾向攻击性角色（雾行者/掮客/守望官）与针对领先者
  greed: number; // 0..1 囤金 vs 尽快建造
  risk: number; // 0..1 冒险程度（博弈中的方差偏好）
  bluff: number; // 0..1 选角迷惑性（偶尔选非最优角色以隐藏意图）
  grudge: number; // 0..1 记仇：被针对后报复同一玩家
  chattiness: number; // 0..1 发言频率
}

export interface Persona {
  id: string;
  name: string; // 中文名
  title: string; // 称号，如"云商行会长"
  bio: string; // 1–2 句人设
  portrait: string; // 对应 src/art 中的肖像 id
  color: string; // 主题色 hex
  traits: PersonaTraits;
  favoriteRoles: string[]; // RoleId[]
  lines: Partial<Record<LineTrigger, string[]>>; // 离线台词；支持 {target} {role} {gold} 占位符
  llmStyle: string; // 给 LLM 的说话风格描述（可选在线台词）
}
