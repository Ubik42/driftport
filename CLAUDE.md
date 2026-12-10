# 浮港议会 Driftport

原创电子桌游：暗选角色轮抽 + 城区建造，带 AI NPC 对手。规则见 `docs/SPEC.md`。
全部名称、角色、卡牌、美术为原创，不使用任何既有商业桌游的名称、角色名、卡名或美术风格。

技术栈：Vite 8 + React 19 + TypeScript 7（`erasableSyntaxOnly`：不用 enum、namespace、参数属性），zustand，motion，vitest，tsx。纯前端，无后端。

## 目录与归属

| 目录 | 内容 |
| --- | --- |
| `src/engine/` | 纯 TS 规则引擎，无 DOM 依赖，确定性（种子 RNG）。`types.ts` 是三方共享契约 |
| `src/engine/data/` | 角色与建筑静态数据 |
| `src/ai/` | AI 决策：信念推断、启发式 bot、ISMCTS、人设参数化、可选 LLM 台词 |
| `src/content/` | NPC 人设、台词、文案、规则说明文本 |
| `src/art/` | SVG 美术组件：角色肖像、建筑卡面、NPC 肖像、图标、桌面背景 |
| `src/ui/` | React 界面、状态 store、对局驱动循环、动画 |
| `scripts/` | 无头模拟、平衡统计 |

## 引擎 API（`src/engine/index.ts`）

```ts
createGame(config: GameConfig): GameState
getPending(state: GameState): PendingDecision | null      // gameOver 时为 null
getLegalActions(state: GameState, player: PlayerId): Action[]
applyAction(state: GameState, action: Action): { state: GameState; events: GameEvent[] } // 不修改入参
getView(state: GameState, player: PlayerId): PlayerView   // 隐藏信息过滤
determinize(view: PlayerView, seed: number): GameState    // 按视角随机补全隐藏信息，供 ISMCTS
scoreGame(state: GameState): ScoreLine[]
cloneState(state: GameState): GameState                    // 快速深拷贝
ROLES: RoleDef[]; ROLE_BY_ID: Record<RoleId, RoleDef>
BUILDINGS: BuildingDef[]; getBuildingDef(defId: string): BuildingDef
```

`getLegalActions` 对 `wardenSeize`、`build`、`keepCards` 等需要枚举参数的动作返回完整展开列表；`keepCards` 枚举所有合法组合。

## 约定

- 回复与文档用中文；代码标识符用英文。
- 子模块只改自己目录。需要改 `types.ts` 时保持向后兼容，并在报告中说明。
- 检查用 `npx tsc -p tsconfig.app.json --noEmit`、`npx vitest run <dir>`；构建用 `npm run build`。
- 不新增依赖；确有必要时在报告中说明。
