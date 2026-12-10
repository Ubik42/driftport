// 打印一局全 AI 对局的思考气泡，便于检查 NPC 行为与理由文本。
// 用法：npx tsx scripts/trace.ts [--seed 3] [--lineup hard,normal,normal,easy,normal] [--rounds 3]

import { applyAction, createGame, getLegalActions, getPending, getView, scoreGame } from '../src/engine/index.ts';
import { createNpc, type Difficulty } from '../src/ai/index.ts';
import { PERSONAS } from '../src/content/personas.ts';

const argv = process.argv.slice(2);
const get = (k: string, d: string) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : d;
};
const seed = Number(get('seed', '3'));
const lineup = get('lineup', 'hard,normal,normal,easy,normal').split(',') as Difficulty[];
const maxRounds = Number(get('rounds', '99'));

const personas = lineup.map((_, i) => PERSONAS[(seed + i) % PERSONAS.length]);
const names: Record<number, string> = Object.fromEntries(personas.map((p, i) => [i, p.name]));
let s = createGame({ players: personas.map((p) => ({ name: p.name, isHuman: false })), seed });
const npcs = lineup.map((d, i) => createNpc({ player: i, difficulty: d, persona: personas[i], seed: seed * 10 + i, names, timeBudgetMs: d === 'hard' ? 150 : 600 }));

let round = 0;
for (let step = 0; step < 5000; step++) {
  const pend = getPending(s);
  if (!pend) break;
  if (s.round !== round) {
    round = s.round;
    if (round > maxRounds) break;
    console.log(`\n—— 第 ${round} 轮 ——  钥匙：${names[s.keyHolder]}  面朝上移除：${s.draft.faceUpRemoved.join(',') || '无'}`);
  }
  const p = pend.player;
  const legal = getLegalActions(s, p);
  const a = npcs[p].decide(getView(s, p), legal);
  const th = npcs[p].thought;
  if (legal.length > 1 || a.type === 'pickRole') {
    const pl = s.players[p];
    console.log(`  [${lineup[p]}] ${names[p]}（${pl.gold} 金/${pl.hand.length} 牌/${pl.city.length} 座）：${th?.text ?? a.type}`);
  }
  s = applyAction(s, a).state;
}
console.log('\n终局：');
for (const l of scoreGame(s).sort((a, b) => a.rank - b.rank)) {
  console.log(`  #${l.rank} ${names[l.player]}（${lineup[l.player]}）${l.total} 分 = 建筑 ${l.buildings} + 五色 ${l.fiveSuits} + 完成 ${l.completion} + 奇观 ${l.marvels}`);
}
