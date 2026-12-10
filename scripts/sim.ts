// 无头锦标赛：各难度互相对战，输出胜率、平均分、平均轮数、角色选取与胜率关联、奇观胜率贡献。
//
// 用法：npx tsx scripts/sim.ts --games 500 --players 5 [--workers 16] [--hardMs 150] [--masterMs 600]
//        [--matchups normal-vs-random,hard-vs-normal,master-vs-normal,easy-vs-normal,mixed] [--personas] [--seed 1]
//
// 对局"A-vs-B"：1 名 A 与 (players-1) 名 B，A 的座位随机。mixed：random/easy/normal/hard/master 轮流入座。

import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import {
  applyAction,
  createGame,
  getBuildingDef,
  getLegalActions,
  getPending,
  getView,
  scoreGame,
  type Action,
  type GameState,
  type RoleId,
} from '../src/engine/index.ts';
import { createBot, createMemory, makeRng, NEUTRAL_TRAITS, setSearchTuning, type BotContext, type Difficulty } from '../src/ai/index.ts';
import { PERSONAS } from '../src/content/personas.ts';

/** 席位：难度，或 难度@变体名（变体为 styleOverride，见 --variants）。 */
type Seat = string;

interface Opts {
  games: number;
  players: number;
  workers: number;
  hardMs: number;
  masterMs: number;
  hardIters?: number;
  masterIters?: number;
  matchups: string[];
  personas: boolean;
  seed: number;
  tune?: string;
  variants: Record<string, Record<string, unknown>>;
}

interface GameResult {
  matchup: string;
  lineup: Seat[];
  scores: number[];
  ranks: number[];
  winner: number;
  rounds: number;
  /** 每名玩家每轮的角色。 */
  roles: RoleId[][];
  marvels: string[][];
  illegal: number;
  ms: number[];
  maxMs: number[];
  decisions: number[];
}

function parseArgs(argv: string[]): Opts {
  const get = (k: string) => {
    const i = argv.indexOf(`--${k}`);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  return {
    games: Number(get('games') ?? 200),
    players: Number(get('players') ?? 5),
    workers: Number(get('workers') ?? Math.max(1, Math.min(20, cpus().length - 2))),
    hardMs: Number(get('hardMs') ?? 150),
    masterMs: Number(get('masterMs') ?? 600),
    hardIters: get('hardIters') ? Number(get('hardIters')) : undefined,
    masterIters: get('masterIters') ? Number(get('masterIters')) : undefined,
    matchups: (get('matchups') ?? 'normal-vs-random,easy-vs-normal,hard-vs-normal,master-vs-normal,mixed').split(','),
    personas: argv.includes('--personas'),
    seed: Number(get('seed') ?? 1),
    tune: get('tune'),
    variants: JSON.parse(get('variants') ?? '{}'),
  };
}

function lineupFor(matchup: string, players: number, gameIdx: number): Seat[] {
  if (matchup === 'mixed') {
    const all: Seat[] = ['random', 'easy', 'normal', 'hard', 'master', 'normal'];
    const seats = all.slice(0, players);
    // 轮换座位
    const k = gameIdx % players;
    return seats.slice(k).concat(seats.slice(0, k));
  }
  const [a, b] = matchup.split('-vs-') as [Seat, Seat];
  const seats: Seat[] = new Array(players).fill(b);
  seats[gameIdx % players] = a;
  return seats;
}

const keyOf = (a: Action) => JSON.stringify(a);

function playGame(matchup: string, lineup: Seat[], seed: number, o: Opts): GameResult {
  const n = lineup.length;
  let s: GameState = createGame({ players: lineup.map((d, i) => ({ name: `${d}#${i}`, isHuman: false })), seed });
  const base = (x: Seat) => x.split('@')[0] as Difficulty | 'random';
  const bots = lineup.map((x) => createBot(base(x)));
  const ctxs: BotContext[] = lineup.map((x, i) => {
    const d = base(x);
    const variant = x.includes('@') ? o.variants[x.split('@')[1]] : undefined;
    const persona = o.personas ? PERSONAS[(seed + i * 7) % PERSONAS.length] : null;
    return {
      rng: makeRng(seed * 1009 + i * 7919 + 13),
      traits: persona?.traits ?? NEUTRAL_TRAITS,
      difficulty: d === 'random' ? 'easy' : d,
      memory: createMemory(),
      timeBudgetMs: d === 'hard' ? o.hardMs : d === 'master' ? o.masterMs : undefined,
      iterationBudget: d === 'hard' ? o.hardIters : d === 'master' ? o.masterIters : undefined,
      styleOverride: variant,
    };
  });
  const roles: RoleId[][] = Array.from({ length: n }, () => []);
  let illegal = 0;
  const ms = new Array<number>(n).fill(0);
  const maxMs = new Array<number>(n).fill(0);
  const decisions = new Array<number>(n).fill(0);
  for (let step = 0; step < 20000; step++) {
    const pend = getPending(s);
    if (!pend) break;
    const p = pend.player;
    const legal = getLegalActions(s, p);
    const view = getView(s, p);
    const t0 = performance.now();
    let a = bots[p].decide(view, legal, ctxs[p]);
    const dt = performance.now() - t0;
    ms[p] += dt;
    if (dt > maxMs[p]) maxMs[p] = dt;
    decisions[p]++;
    const keys = new Set(legal.map(keyOf));
    if (!keys.has(keyOf(a))) {
      illegal++;
      a = legal[0];
    }
    if (a.type === 'pickRole') roles[p].push(a.role);
    s = applyAction(s, a).state;
  }
  const lines = scoreGame(s);
  const scores: number[] = [];
  const ranks: number[] = [];
  for (const l of lines) {
    scores[l.player] = l.total;
    ranks[l.player] = l.rank;
  }
  const winner = ranks.indexOf(1);
  const marvels = s.players.map((p) => p.city.map((c) => getBuildingDef(c.defId)).filter((d) => d.marvel).map((d) => d.id));
  return { matchup, lineup, scores, ranks, winner, rounds: s.round, roles, marvels, illegal, ms, maxMs, decisions };
}

// ---------------------------------------------------------------- 汇总

function pctS(x: number): string {
  return `${(x * 100).toFixed(1)}%`;
}

function report(results: GameResult[], o: Opts): void {
  const byMatch = new Map<string, GameResult[]>();
  for (const r of results) {
    if (!byMatch.has(r.matchup)) byMatch.set(r.matchup, []);
    byMatch.get(r.matchup)!.push(r);
  }
  console.log(`\n=== 浮港议会 无头锦标赛：${o.players} 人局，每组 ${o.games} 局 ===`);
  console.log(`基线胜率（随机）= ${pctS(1 / o.players)}；${o.tune ? '调参 ' + o.tune + '；' : ''}hard ${o.hardIters ? o.hardIters + ' 次迭代' : o.hardMs + 'ms'}，master ${o.masterIters ? o.masterIters + ' 次迭代' : o.masterMs + 'ms'}`);
  for (const [m, rs] of byMatch) {
    console.log(`\n--- ${m}（${rs.length} 局）---`);
    const stat = new Map<Seat, { seats: number; wins: number; score: number; ms: number; dec: number; max: number }>();
    for (const r of rs) {
      r.lineup.forEach((d, i) => {
        const st = stat.get(d) ?? { seats: 0, wins: 0, score: 0, ms: 0, dec: 0, max: 0 };
        st.seats++;
        if (r.winner === i) st.wins++;
        st.score += r.scores[i];
        st.ms += r.ms[i];
        st.dec += r.decisions[i];
        st.max = Math.max(st.max, r.maxMs[i]);
        stat.set(d, st);
      });
    }
    for (const [d, st] of stat) {
      console.log(
        `  ${d.padEnd(7)} 席位 ${String(st.seats).padStart(5)}  胜率 ${pctS(st.wins / st.seats).padStart(6)}  平均分 ${(st.score / st.seats).toFixed(1).padStart(5)}  每步 ${(st.ms / Math.max(1, st.dec)).toFixed(1)}ms（最长 ${st.max.toFixed(0)}ms）`,
      );
    }
    const rounds = rs.reduce((a, r) => a + r.rounds, 0) / rs.length;
    const illegal = rs.reduce((a, r) => a + r.illegal, 0);
    console.log(`  平均轮数 ${rounds.toFixed(2)}，非法动作 ${illegal}`);
  }

  // 角色：被选率与胜率关联（全部对局）
  const roleIds: RoleId[] = ['mistwalker', 'broker', 'cartographer', 'harbormaster', 'oracle', 'scholar', 'engineer', 'warden'];
  const picks: Record<string, number> = {};
  const winnerPicks: Record<string, number> = {};
  let totalPicks = 0;
  let totalWinnerPicks = 0;
  let totalRounds = 0;
  for (const r of results) {
    totalRounds += r.rounds;
    r.roles.forEach((rl, i) => {
      for (const x of rl) {
        picks[x] = (picks[x] ?? 0) + 1;
        totalPicks++;
        if (i === r.winner) {
          winnerPicks[x] = (winnerPicks[x] ?? 0) + 1;
          totalWinnerPicks++;
        }
      }
    });
  }
  console.log(`\n=== 角色（全部 ${results.length} 局）===`);
  console.log('  角色          每轮被选率   占全部选取   占赢家选取   关联(赢家/全体)');
  for (const x of roleIds) {
    const pr = (picks[x] ?? 0) / totalRounds;
    const share = (picks[x] ?? 0) / totalPicks;
    const wshare = (winnerPicks[x] ?? 0) / Math.max(1, totalWinnerPicks);
    console.log(`  ${x.padEnd(13)} ${pctS(pr).padStart(9)}   ${pctS(share).padStart(9)}   ${pctS(wshare).padStart(9)}   ${(wshare / Math.max(1e-9, share)).toFixed(2)}`);
  }

  // 奇观
  const built: Record<string, number> = {};
  const builtWins: Record<string, number> = {};
  for (const r of results) {
    r.marvels.forEach((ms, i) => {
      for (const m of ms) {
        built[m] = (built[m] ?? 0) + 1;
        if (i === r.winner) builtWins[m] = (builtWins[m] ?? 0) + 1;
      }
    });
  }
  console.log(`\n=== 奇观（建成者胜率，基线 ${pctS(1 / o.players)}）===`);
  const ms = Object.keys(built).sort((a, b) => (builtWins[b] ?? 0) / built[b] - (builtWins[a] ?? 0) / built[a]);
  for (const m of ms) {
    console.log(`  ${getBuildingDef(m).name.padEnd(6, '　')} ${m.padEnd(17)} 建成 ${String(built[m]).padStart(5)} 次（${pctS(built[m] / results.length)} 局）  建成者胜率 ${pctS((builtWins[m] ?? 0) / built[m])}`);
  }
}

// ---------------------------------------------------------------- 入口

interface Job {
  matchup: string;
  idx: number;
}

if (!isMainThread) {
  const { jobs, opts } = workerData as { jobs: Job[]; opts: Opts };
  if (opts.tune) setSearchTuning(JSON.parse(opts.tune));
  for (const j of jobs) {
    const lineup = lineupFor(j.matchup, opts.players, j.idx);
    const seed = opts.seed * 100003 + j.idx * 7 + j.matchup.length * 1000003;
    parentPort!.postMessage(playGame(j.matchup, lineup, seed, opts));
  }
  parentPort!.postMessage('done');
} else {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.tune) setSearchTuning(JSON.parse(opts.tune));
  const jobs: Job[] = [];
  for (const m of opts.matchups) for (let i = 0; i < opts.games; i++) jobs.push({ matchup: m, idx: i });
  const t0 = Date.now();
  const results: GameResult[] = [];
  const W = Math.max(1, Math.min(opts.workers, jobs.length));
  if (W === 1) {
    for (const j of jobs) {
      const lineup = lineupFor(j.matchup, opts.players, j.idx);
      const seed = opts.seed * 100003 + j.idx * 7 + j.matchup.length * 1000003;
      results.push(playGame(j.matchup, lineup, seed, opts));
    }
    report(results, opts);
    console.log(`\n耗时 ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  } else {
    const buckets: Job[][] = Array.from({ length: W }, () => []);
    jobs.forEach((j, i) => buckets[i % W].push(j));
    let done = 0;
    const self = fileURLToPath(import.meta.url);
    for (const b of buckets) {
      const w = new Worker(self, { workerData: { jobs: b, opts } });
      w.on('message', (m: GameResult | 'done') => {
        if (m === 'done') {
          done++;
          if (done === W) {
            report(results, opts);
            console.log(`\n耗时 ${((Date.now() - t0) / 1000).toFixed(1)}s（${W} 个 worker）`);
          }
          return;
        }
        results.push(m);
        if (results.length % 100 === 0) process.stderr.write(`  已完成 ${results.length}/${jobs.length}\n`);
      });
      w.on('error', (e) => {
        console.error(e);
        process.exit(1);
      });
    }
  }
}
