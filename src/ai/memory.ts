// 记忆更新：从公开事件流中提取"谁针对过我"、各轮揭示的角色、选角时的局面快照。

import type { PlayerView, RoleId } from '../engine/types.ts';
import { getBuildingDef } from '../engine/index.ts';
import type { BotMemory, SnapPlayer } from './types.ts';

const GRUDGE_DECAY = 0.85;

export function updateMemory(view: PlayerView, mem: BotMemory): void {
  const me = view.me;
  // 新对局（轮次回退）时清空
  if (view.round < mem.lastRound) {
    mem.grudges = {};
    mem.draftSeen = {};
    mem.revealedHistory = {};
    mem.snapshots = {};
    mem.eventCursor = 0;
  }
  if (view.round > mem.lastRound) {
    for (const k of Object.keys(mem.grudges)) mem.grudges[+k] *= Math.pow(GRUDGE_DECAY, view.round - mem.lastRound);
  }
  mem.lastRound = view.round;

  // 选角阶段快照（选角期间各玩家局面不变）
  if (view.phase === 'draft' && !mem.snapshots[view.round]) {
    const snap: SnapPlayer[] = [];
    snap[me] = { gold: view.self.gold, handCount: view.self.hand.length, city: view.self.city.map((c) => c.defId) };
    for (const o of view.opponents) snap[o.id] = { gold: o.gold, handCount: o.handCount, city: o.city.map((c) => c.defId) };
    mem.snapshots[view.round] = snap;
  }
  if (view.phase === 'draft' && view.draft.available) {
    mem.draftSeen[view.round] = { available: view.draft.available.slice(), pickIndex: view.draft.pickIndex };
  }

  const evs = view.events;
  if (evs.length < mem.eventCursor) mem.eventCursor = 0;
  let round = view.round;
  // 事件中轮次以 roundStart 为界；从游标处向前推断当前轮次
  for (let i = mem.eventCursor; i < evs.length; i++) {
    const e = evs[i];
    switch (e.type) {
      case 'roundStart':
        round = e.round;
        break;
      case 'roleCalled':
        if (e.player !== null) {
          (mem.revealedHistory[round] ??= {})[e.player] = e.role;
        }
        break;
      case 'silenced':
        if (e.by !== me && view.self.role === e.target && round === view.round) addGrudge(mem, e.by, 1.5);
        break;
      case 'brokerPaid':
        if (e.from === me && e.to !== me) addGrudge(mem, e.to, 0.5 * e.amount + 0.5);
        break;
      case 'seized':
        if (e.target === me && e.by !== me) addGrudge(mem, e.by, getBuildingDef(e.card.defId).cost + 1);
        break;
    }
  }
  mem.eventCursor = evs.length;
}

function addGrudge(mem: BotMemory, p: number, amount: number): void {
  mem.grudges[p] = (mem.grudges[p] ?? 0) + amount;
}

/** 某玩家历史上揭示各角色的频率（0..1）。 */
export function roleFrequency(mem: BotMemory, p: number): Partial<Record<RoleId, number>> {
  const out: Partial<Record<RoleId, number>> = {};
  let rounds = 0;
  for (const k of Object.keys(mem.revealedHistory)) {
    const r = mem.revealedHistory[+k][p];
    if (!r) continue;
    rounds++;
    out[r] = (out[r] ?? 0) + 1;
  }
  if (rounds > 0) for (const r of Object.keys(out) as RoleId[]) out[r] = out[r]! / rounds;
  return out;
}
