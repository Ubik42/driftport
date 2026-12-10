// 规则引擎适配层：直接转出 src/engine 的公开 API，UI 其余代码只从这里取引擎函数。
export {
  createGame,
  getPending,
  getLegalActions,
  applyAction,
  getView,
  scoreGame,
  ROLES,
  ROLE_BY_ID,
  BUILDINGS,
  getBuildingDef,
  incomeAmount,
  buildCost,
} from '../../engine';
