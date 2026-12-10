// 从 game.log 推导终局回顾：每轮角色时间线、本局高光、五色统计。
import type { GameState, PlayerId, RoleId, ScoreLine, Suit } from '../../../engine/types';
import { getBuildingDef, scoreGame } from '../../adapters/engine';
import { buildingName, roleName } from '../../events';

export interface TimelineCell {
  role: RoleId;
  fogged: boolean;
  robbed: number | null; // 被掮客收走的金额
}

export interface Timeline {
  rounds: number;
  /** rows[player][round-1] */
  rows: (TimelineCell | null)[][];
}

export function roleTimeline(s: GameState): Timeline {
  const n = s.players.length;
  const rows: (TimelineCell | null)[][] = Array.from({ length: n }, () => []);
  let round = 0;
  let fog: RoleId | null = null;
  const cellOf: Record<number, TimelineCell> = {};
  for (const e of s.log) {
    if (e.type === 'roundStart') {
      round = e.round;
      fog = null;
      for (const r of rows) r[round - 1] = null;
    } else if (e.type === 'silenced') fog = e.target;
    else if (e.type === 'roleCalled' && e.player != null && round > 0) {
      const c: TimelineCell = { role: e.role, fogged: fog === e.role, robbed: null };
      rows[e.player][round - 1] = c;
      cellOf[e.player] = c;
    } else if (e.type === 'brokerPaid' && cellOf[e.from]) {
      cellOf[e.from].robbed = e.amount;
    }
  }
  return { rounds: round, rows: rows.map((r) => Array.from({ length: round }, (_, i) => r[i] ?? null)) };
}

export type HighlightIcon = 'build' | 'fog' | 'seize' | 'coin' | 'crown' | 'marvel' | 'hammer';

export interface Highlight {
  id: string;
  icon: HighlightIcon;
  title: string;
  who: PlayerId;
  value: string;
  detail: string;
}

function suitOf(defId: string): Suit | null {
  try {
    return getBuildingDef(defId).suit;
  } catch {
    return null;
  }
}

export function highlights(s: GameState, nameOf: (p: PlayerId) => string): Highlight[] {
  const out: Highlight[] = [];
  const n = s.players.length;
  let round = 0;
  let fog: RoleId | null = null;
  let bigBuild: { p: PlayerId; cost: number; defId: string; round: number } | null = null;
  let bigSeize: { by: PlayerId; target: PlayerId; paid: number; defId: string; round: number } | null = null;
  let bigGold: { p: PlayerId; amount: number; reason: string; round: number } | null = null;
  const fogged = new Array<number>(n).fill(0);
  const fogCast = new Array<number>(n).fill(0);
  const brokerTake = new Array<number>(n).fill(0);
  const builds = new Array<number>(n).fill(0);
  const marvels = new Array<number>(n).fill(0);
  const seizedLost = new Array<number>(n).fill(0);
  let first: { p: PlayerId; round: number } | null = null;

  for (const e of s.log) {
    switch (e.type) {
      case 'roundStart':
        round = e.round;
        fog = null;
        break;
      case 'silenced':
        fog = e.target;
        fogCast[e.by]++;
        break;
      case 'roleCalled':
        if (e.player != null && fog === e.role) fogged[e.player]++;
        break;
      case 'built':
        builds[e.player]++;
        if (suitOf(e.card.defId) === 'marvel') marvels[e.player]++;
        if (!bigBuild || e.cost > bigBuild.cost) bigBuild = { p: e.player, cost: e.cost, defId: e.card.defId, round };
        break;
      case 'seized':
        seizedLost[e.target]++;
        if (!bigSeize || e.paid > bigSeize.paid) bigSeize = { by: e.by, target: e.target, paid: e.paid, defId: e.card.defId, round };
        break;
      case 'brokerPaid':
        brokerTake[e.to] += e.amount;
        break;
      case 'gold':
        if (e.amount > 0 && (!bigGold || e.amount > bigGold.amount)) bigGold = { p: e.player, amount: e.amount, reason: e.reason, round };
        break;
      case 'cityComplete':
        if (e.order === 1) first = { p: e.player, round };
        break;
    }
  }
  const argmax = (arr: number[]) => arr.reduce((bi, v, i) => (v > arr[bi] ? i : bi), 0);

  if (bigBuild)
    out.push({
      id: 'bigBuild',
      icon: 'build',
      title: '最大手笔',
      who: bigBuild.p,
      value: `${bigBuild.cost} 金`,
      detail: `第 ${bigBuild.round} 轮建起${buildingName(bigBuild.defId)}`,
    });
  if (first)
    out.push({ id: 'first', icon: 'crown', title: '率先封顶', who: first.p, value: `第 ${first.round} 轮`, detail: '第一个建满城区，敲响终局钟' });
  const fm = argmax(fogged);
  if (fogged[fm] > 0)
    out.push({ id: 'fogged', icon: 'fog', title: '雾中常客', who: fm, value: `${fogged[fm]} 次`, detail: '被雾封次数最多，雾行者总能猜中他' });
  const fc = argmax(fogCast);
  if (fogCast[fc] > 1)
    out.push({ id: 'fogCast', icon: 'fog', title: '布雾人', who: fc, value: `${fogCast[fc]} 次`, detail: '以雾行者身份宣告雾封最多' });
  if (bigSeize)
    out.push({
      id: 'seize',
      icon: 'seize',
      title: '最贵征调',
      who: bigSeize.by,
      value: `${bigSeize.paid} 金`,
      detail: `第 ${bigSeize.round} 轮拆走${nameOf(bigSeize.target)}的${buildingName(bigSeize.defId)}`,
    });
  const bk = argmax(brokerTake);
  if (brokerTake[bk] > 0)
    out.push({ id: 'broker', icon: 'coin', title: '掮客之王', who: bk, value: `${brokerTake[bk]} 金`, detail: '靠掮客点名累计收账' });
  const mv = argmax(marvels);
  if (marvels[mv] > 1)
    out.push({ id: 'marvel', icon: 'marvel', title: '奇观收藏家', who: mv, value: `${marvels[mv]} 座`, detail: '城区里的奇观最多' });
  const sl = argmax(seizedLost);
  if (seizedLost[sl] > 1)
    out.push({ id: 'seizedLost', icon: 'seize', title: '拆迁大户', who: sl, value: `${seizedLost[sl]} 座`, detail: '被守望官征调的建筑最多' });
  const bd = argmax(builds);
  if (out.length < 6 && builds[bd] > 0)
    out.push({ id: 'builds', icon: 'hammer', title: '勤勉营造', who: bd, value: `${builds[bd]} 座`, detail: '整局建造次数最多（含被拆的）' });
  if (out.length < 6 && bigGold)
    out.push({ id: 'gold', icon: 'coin', title: '最大进账', who: bigGold.p, value: `+${bigGold.amount}`, detail: `第 ${bigGold.round} 轮单笔入账` });
  return out.slice(0, 6);
}

/** 读取终局分数（优先 gameOver 事件）。 */
export function finalScores(s: GameState): ScoreLine[] {
  try {
    const ev = [...s.log].reverse().find((e) => e.type === 'gameOver');
    return ev && ev.type === 'gameOver' ? ev.scores : scoreGame(s);
  } catch {
    return [];
  }
}

export function suitsOf(s: GameState, p: PlayerId): Set<Suit> {
  const set = new Set<Suit>();
  for (const c of s.players[p].city) {
    const su = suitOf(c.defId);
    if (su) set.add(su);
  }
  return set;
}

export { roleName };
