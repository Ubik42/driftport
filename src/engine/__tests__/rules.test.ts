import { describe, expect, it } from 'vitest';
import {
  BUILDINGS,
  ROLES,
  applyAction,
  getLegalActions,
  getPending,
  getView,
  scoreGame,
  type Action,
  type GameState,
} from '../index.ts';
import { act, autoUntil, newGame, setupAction, takeCard } from './helpers.ts';

const types = (s: GameState, pid: number) => getLegalActions(s, pid).map((a) => a.type);
const findAct = (s: GameState, pid: number, pred: (a: Action) => boolean) => {
  const a = getLegalActions(s, pid).find(pred);
  if (!a) throw new Error('找不到动作');
  return a;
};

describe('数据', () => {
  it('8 角色、54 常规 + 12 奇观', () => {
    expect(ROLES.map((r) => r.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    const regular = BUILDINGS.filter((b) => b.suit !== 'marvel');
    expect(regular.reduce((n, b) => n + b.copies, 0)).toBe(54);
    for (const suit of ['trade', 'shrine', 'academy', 'guard'] as const) {
      const n = regular.filter((b) => b.suit === suit).reduce((x, b) => x + b.copies, 0);
      expect(n).toBeGreaterThanOrEqual(13);
      expect(n).toBeLessThanOrEqual(14);
    }
    for (const b of regular) {
      expect(b.copies).toBeGreaterThanOrEqual(2);
      expect(b.copies).toBeLessThanOrEqual(5);
    }
    expect(BUILDINGS.filter((b) => b.suit === 'marvel').length).toBe(12);
  });
});

describe('选角', () => {
  it('4/5/6 人局移除张数，面朝上不含港督', () => {
    for (let seed = 1; seed <= 200; seed++) {
      for (const n of [4, 5, 6]) {
        const s = newGame(n, seed);
        expect(s.draft.faceDownRemoved.length).toBe(1);
        expect(s.draft.faceUpRemoved.length).toBe(n === 4 ? 2 : n === 5 ? 1 : 0);
        expect(s.draft.faceUpRemoved).not.toContain('harbormaster');
        expect(s.draft.available.length).toBe(8 - 1 - s.draft.faceUpRemoved.length);
      }
    }
  });

  it('6 人局最后一人二选一，另一张面朝下', () => {
    let s = newGame(6, 3, 2);
    expect(getPending(s)!.player).toBe(2);
    for (let i = 0; i < 5; i++) {
      const pend = getPending(s)!;
      s = act(s, getLegalActions(s, pend.player)[0]);
    }
    expect(s.draft.available.length).toBe(2);
    expect(getPending(s)!.player).toBe(1);
    s = act(s, getLegalActions(s, 1)[0]);
    expect(s.phase).toBe('action');
    expect(s.draft.faceDownRemoved.length).toBe(2);
  });

  it('选角顺序从持钥匙者开始顺时针', () => {
    const s = newGame(5, 9, 3);
    expect(s.draft.pickOrder).toEqual([3, 4, 0, 1, 2]);
  });
});

describe('角色', () => {
  it('雾行者：宣告雾封并抽 1；被雾封的营造师无 +1 金、只能建 1 座、无折扣', () => {
    let s = setupAction({
      roles: ['mistwalker', 'engineer', 'warden', 'scholar'],
      hands: [[], ['trade_wharf', 'shrine_rainbell'], [], []],
      gold: [0, 2, 0, 0],
    });
    expect(getPending(s)).toEqual({ player: 0, phase: 'action', step: 'announce' });
    expect(getLegalActions(s, 0).length).toBe(7);
    s = act(s, { type: 'announceSilence', player: 0, target: 'engineer' });
    expect(s.players[0].hand.length).toBe(1);
    expect(s.silencedRole).toBe('engineer');
    s = autoUntil(s, 1);
    expect(s.turn!.role).toBe('engineer');
    expect(s.turn!.silenced).toBe(true);
    expect(s.players[1].gold).toBe(2);
    expect(s.turn!.buildsLeft).toBe(1);
    s = act(s, { type: 'takeGold', player: 1 });
    s = act(s, findAct(s, 1, (a) => a.type === 'build'));
    expect(s.players[1].gold).toBe(3);
    expect(types(s, 1)).not.toContain('build');
  });

  it('雾封的守望官：无颜色收入、不能征调，结束回合也不自动收入', () => {
    let s = setupAction({
      roles: ['mistwalker', 'oracle', 'warden', 'scholar'],
      cities: [[], ['trade_wharf'], ['guard_lookout_mast', 'guard_cable_post'], []],
      gold: [0, 0, 5, 0],
    });
    s = act(s, { type: 'announceSilence', player: 0, target: 'warden' });
    s = autoUntil(s, 2);
    s = act(s, { type: 'takeGold', player: 2 });
    expect(types(s, 2)).not.toContain('collectIncome');
    expect(types(s, 2)).not.toContain('wardenSeize');
    s = act(s, { type: 'endTurn', player: 2 });
    expect(s.players[2].gold).toBe(7);
  });

  it('掮客：目标揭示时立即付 min(4, 金币)，雾封目标不可选', () => {
    let s = setupAction({
      roles: ['broker', 'oracle', 'scholar', 'warden'],
      gold: [0, 5, 1, 0],
    });
    expect(getPending(s)!.step).toBe('announce');
    s = act(s, { type: 'announceBroker', player: 0, target: 'oracle' });
    s = act(s, { type: 'takeGold', player: 0 });
    s = act(s, { type: 'endTurn', player: 0 });
    expect(s.turn!.role).toBe('oracle');
    expect(s.players[1].gold).toBe(1);
    expect(s.players[0].gold).toBe(6);

    let s2 = setupAction({ roles: ['broker', 'oracle', 'scholar', 'warden'], gold: [0, 5, 1, 0] });
    s2 = act(s2, { type: 'announceBroker', player: 0, target: 'scholar' });
    s2 = autoUntil(s2, 2);
    expect(s2.players[2].gold).toBe(1); // 付清后学者揭示 +1;

    let s3 = setupAction({ roles: ['mistwalker', 'broker', 'oracle', 'warden'] });
    s3 = act(s3, { type: 'announceSilence', player: 0, target: 'oracle' });
    s3 = autoUntil(s3, 1);
    const targets = getLegalActions(s3, 1).map((a) => (a.type === 'announceBroker' ? a.target : null));
    expect(targets).not.toContain('oracle');
    expect(targets).not.toContain('broker');
    expect(targets.length).toBe(5);
  });

  it('被雾封的掮客跳过宣告', () => {
    let s = setupAction({ roles: ['mistwalker', 'broker', 'oracle', 'warden'] });
    s = act(s, { type: 'announceSilence', player: 0, target: 'broker' });
    s = autoUntil(s, 1);
    expect(getPending(s)!.step).toBe('basic');
  });

  it('织图师 (a)：抽 3 保留任意，弃牌时得 1 金（最多 1）', () => {
    for (const [keep, gold] of [
      [0, 1],
      [1, 1],
      [2, 1],
      [3, 0],
    ]) {
      let s = setupAction({ roles: ['cartographer', 'oracle', 'scholar', 'warden'], gold: [0, 0, 0, 0] });
      s = act(s, { type: 'drawCards', player: 0 });
      s = act(s, getLegalActions(s, 0)[0]);
      const hand0 = s.players[0].hand.length;
      s = act(s, { type: 'cartographerDraw', player: 0 });
      expect(s.turn!.step).toBe('cartographerKeep');
      expect(getLegalActions(s, 0).length).toBe(8);
      const uids = s.turn!.drawn.slice(0, keep).map((c) => c.uid);
      s = act(s, { type: 'keepCards', player: 0, uids });
      expect(s.players[0].hand.length).toBe(hand0 + keep);
      expect(s.players[0].gold).toBe(gold);
      expect(types(s, 0)).not.toContain('cartographerSwap');
    }
  });

  it('织图师 (b)：与有手牌的玩家交换随机牌', () => {
    let s = setupAction({
      roles: ['cartographer', 'oracle', 'scholar', 'warden'],
      hands: [['trade_wharf'], ['shrine_rainbell'], [], ['guard_lookout_mast']],
    });
    s = act(s, { type: 'takeGold', player: 0 });
    const swaps = getLegalActions(s, 0).filter((a) => a.type === 'cartographerSwap');
    expect(swaps.map((a) => (a.type === 'cartographerSwap' ? a.target : -1))).toEqual([1, 3]);
    s = act(s, { type: 'cartographerSwap', player: 0, target: 1 });
    expect(s.players[0].hand.map((c) => c.defId)).toEqual(['shrine_rainbell']);
    expect(s.players[1].hand.map((c) => c.defId)).toEqual(['trade_wharf']);
    expect(types(s, 0)).not.toContain('cartographerDraw');
  });

  it('港督：雾封仍拿钥匙；颜色收入只按商埠（灯塔不计）', () => {
    let s = setupAction({
      roles: ['mistwalker', 'harbormaster', 'oracle', 'scholar'],
      cities: [[], ['trade_wharf', 'trade_exchange'], [], []],
    });
    s = act(s, { type: 'announceSilence', player: 0, target: 'harbormaster' });
    s = autoUntil(s, 1);
    expect(s.keyHolder).toBe(1);
    expect(s.turn!.silenced).toBe(true);
    s = act(s, { type: 'takeGold', player: 1 });
    expect(types(s, 1)).not.toContain('collectIncome');

    let t = setupAction({
      roles: ['harbormaster', 'oracle', 'scholar', 'warden'],
      cities: [['trade_wharf', 'trade_exchange', 'sky_lighthouse', 'shrine_rainbell'], [], [], []],
    });
    expect(t.keyHolder).toBe(0);
    t = act(t, { type: 'takeGold', player: 0 });
    t = act(t, { type: 'collectIncome', player: 0 });
    expect(t.players[0].gold).toBe(2 + 1 + 2);
    expect(types(t, 0)).not.toContain('collectIncome');
  });

  it('无人选港督时钥匙不动', () => {
    let s = setupAction({ roles: ['mistwalker', 'broker', 'oracle', 'scholar'] });
    s.keyHolder = 2;
    while (s.round === 1) s = act(s, getLegalActions(s, getPending(s)!.player)[0]);
    expect(s.keyHolder).toBe(2);
    expect(s.draft.pickOrder[0]).toBe(2);
  });

  it('结束回合时未收的收入自动收取', () => {
    let s = setupAction({
      roles: ['harbormaster', 'oracle', 'scholar', 'warden'],
      cities: [['trade_wharf', 'trade_exchange'], [], [], []],
    });
    s = act(s, { type: 'takeGold', player: 0 });
    s = act(s, { type: 'endTurn', player: 0 });
    expect(s.players[0].gold).toBe(5);
  });

  it('风祭司：手牌 0 抽 1；风祠收入；免疫征调（被雾封则不免疫）', () => {
    let s = setupAction({
      roles: ['oracle', 'scholar', 'engineer', 'warden'],
      cities: [['shrine_rainbell', 'shrine_crane', 'trade_wharf'], [], [], []],
      gold: [0, 0, 0, 5],
    });
    expect(s.players[0].hand.length).toBe(1);
    s = act(s, { type: 'takeGold', player: 0 });
    s = act(s, { type: 'collectIncome', player: 0 });
    expect(s.players[0].gold).toBe(4);
    s = autoUntil(s, 3);
    s = act(s, { type: 'takeGold', player: 3 });
    expect(getLegalActions(s, 3).some((a) => a.type === 'wardenSeize' && a.target === 0)).toBe(false);

    let t = setupAction({
      roles: ['mistwalker', 'oracle', 'engineer', 'warden'],
      cities: [[], ['shrine_rainbell'], [], []],
      gold: [0, 0, 0, 5],
    });
    t = act(t, { type: 'announceSilence', player: 0, target: 'oracle' });
    t = autoUntil(t, 1);
    expect(t.players[1].hand.length).toBe(0);
    t = autoUntil(t, 3);
    t = act(t, { type: 'takeGold', player: 3 });
    expect(getLegalActions(t, 3).some((a) => a.type === 'wardenSeize' && a.target === 1)).toBe(true);
  });

  it('学者：抽 3 留 2；星学收入抽牌；被雾封则抽 2 留 1', () => {
    let s = setupAction({
      roles: ['oracle', 'scholar', 'engineer', 'warden'],
      cities: [[], ['academy_star_pavilion', 'academy_chart_house'], [], []],
    });
    s = autoUntil(s, 1);
    s = act(s, { type: 'drawCards', player: 1 });
    expect(s.turn!.drawn.length).toBe(3);
    expect(s.turn!.keepCount).toBe(2);
    expect(getLegalActions(s, 1).length).toBe(3);
    s = act(s, getLegalActions(s, 1)[0]);
    expect(s.players[1].hand.length).toBe(2);
    s = act(s, { type: 'collectIncome', player: 1 });
    expect(s.players[1].hand.length).toBe(4);
    expect(s.players[1].gold).toBe(1);

    let t = setupAction({ roles: ['mistwalker', 'scholar', 'engineer', 'warden'] });
    t = act(t, { type: 'announceSilence', player: 0, target: 'scholar' });
    t = autoUntil(t, 1);
    t = act(t, { type: 'drawCards', player: 1 });
    expect(t.turn!.drawn.length).toBe(2);
    expect(t.turn!.keepCount).toBe(1);
  });

  it('营造师：+1 金，建 2 座，每座 −1（最低 1）', () => {
    let s = setupAction({
      roles: ['engineer', 'oracle', 'scholar', 'warden'],
      hands: [['trade_wharf', 'trade_exchange', 'shrine_rainbell'], [], [], []],
      gold: [0, 0, 0, 0],
    });
    // 营造师钟序 7，最后由 autoUntil 推进到
    s = autoUntil(s, 0);
    expect(s.turn!.role).toBe('engineer');
    expect(s.players[0].gold).toBe(1);
    s = act(s, { type: 'takeGold', player: 0 });
    const ex = s.players[0].hand.find((c) => c.defId === 'trade_exchange')!;
    s = act(s, { type: 'build', player: 0, uid: ex.uid });
    expect(s.players[0].gold).toBe(1);
    const wh = s.players[0].hand.find((c) => c.defId === 'trade_wharf')!;
    s = act(s, { type: 'build', player: 0, uid: wh.uid });
    expect(s.players[0].gold).toBe(0);
    expect(s.players[0].city.length).toBe(2);
    expect(types(s, 0)).not.toContain('build');
  });

  it('守望官：征调费用 ≤3，付 (费用 − 1)；风暴堡垒与完成城区不可征调', () => {
    let s = setupAction({
      roles: ['oracle', 'scholar', 'engineer', 'warden'],
      cities: [
        [],
        ['guard_gale_battery', 'trade_bridge_bank', 'storm_bastion', 'trade_wharf'],
        [
          'trade_wharf', 'shrine_rainbell', 'academy_star_pavilion', 'guard_lookout_mast',
          'trade_buoy_market', 'shrine_whisper_dais', 'academy_chart_house',
        ],
        ['guard_lookout_mast'],
      ],
      gold: [0, 0, 0, 0],
    });
    s = autoUntil(s, 3);
    s = act(s, { type: 'takeGold', player: 3 });
    const seizes = getLegalActions(s, 3).filter((a) => a.type === 'wardenSeize');
    const ids = seizes.map((a) =>
      a.type === 'wardenSeize' ? `${a.target}:${s.players[a.target].city.find((c) => c.uid === a.uid)!.defId}` : '',
    );
    expect(ids.sort()).toEqual(['1:guard_gale_battery', '1:trade_wharf']);
    const battery = seizes.find((a) => a.type === 'wardenSeize' && s.players[1].city.find((c) => c.uid === a.uid)!.defId === 'guard_gale_battery')!;
    s = act(s, battery);
    expect(s.players[3].gold).toBe(0);
    expect(s.players[1].city.length).toBe(3);
    expect(s.discard[s.discard.length - 1].defId).toBe('guard_gale_battery');
    expect(types(s, 3)).not.toContain('wardenSeize');
    expect(() =>
      applyAction(s, { type: 'wardenSeize', player: 3, target: 1, uid: s.players[1].city[0].uid }),
    ).toThrow();
  });

  it('不能建与城区同名的建筑', () => {
    let s = setupAction({
      roles: ['oracle', 'scholar', 'engineer', 'warden'],
      cities: [['trade_wharf'], [], [], []],
      hands: [['trade_wharf'], [], [], []],
      gold: [5, 0, 0, 0],
    });
    s = act(s, { type: 'takeGold', player: 0 });
    expect(types(s, 0)).not.toContain('build');
    expect(() => applyAction(s, { type: 'build', player: 0, uid: s.players[0].hand[0].uid })).toThrow();
  });
});

describe('奇观', () => {
  it('云铸币厂：拿 3 金', () => {
    let s = setupAction({ roles: ['oracle', 'scholar', 'engineer', 'warden'], cities: [['cloud_mint'], [], [], []] });
    s = act(s, { type: 'takeGold', player: 0 });
    expect(s.players[0].gold).toBe(3);
  });

  it('星图档案馆：抽牌多抽 1 多留 1（学者为抽 4 留 3）', () => {
    let s = setupAction({ roles: ['oracle', 'scholar', 'engineer', 'warden'], cities: [['star_archive'], [], [], []] });
    s = act(s, { type: 'drawCards', player: 0 });
    expect(s.turn!.drawn.length).toBe(3);
    expect(s.turn!.keepCount).toBe(2);
    let t = setupAction({ roles: ['oracle', 'scholar', 'engineer', 'warden'], cities: [[], ['star_archive'], [], []] });
    t = autoUntil(t, 1);
    t = act(t, { type: 'drawCards', player: 1 });
    expect(t.turn!.drawn.length).toBe(4);
    expect(getLegalActions(t, 1).length).toBe(4);
  });

  it('回声钟楼：钟序 ≤3 回合开始 +1 金', () => {
    const s = setupAction({ roles: ['cartographer', 'oracle', 'scholar', 'warden'], cities: [['echo_bell'], [], [], []] });
    expect(s.players[0].gold).toBe(1);
    const t = setupAction({ roles: ['harbormaster', 'oracle', 'scholar', 'warden'], cities: [['echo_bell'], [], [], []] });
    expect(t.players[0].gold).toBe(1); // 港督揭示 +1;
  });

  it('镜湖花园：建成时拿回弃牌堆顶', () => {
    let s = setupAction({
      roles: ['oracle', 'scholar', 'engineer', 'warden'],
      hands: [['mirror_garden'], [], [], []],
      gold: [5, 0, 0, 0],
    });
    const top = takeCard(s, 'trade_wharf');
    s.discard.push(top);
    s = act(s, { type: 'takeGold', player: 0 });
    s = act(s, { type: 'build', player: 0, uid: s.players[0].hand[0].uid });
    expect(s.players[0].hand.map((c) => c.uid)).toEqual([top.uid]);
    expect(s.players[0].gold).toBe(2);
  });

  it('风之熔炉：付 1 金抽 3，每回合一次', () => {
    let s = setupAction({ roles: ['oracle', 'scholar', 'engineer', 'warden'], cities: [['wind_forge'], [], [], []], gold: [0, 0, 0, 0] });
    const h = s.players[0].hand.length;
    s = act(s, { type: 'takeGold', player: 0 });
    s = act(s, { type: 'windForge', player: 0 });
    expect(s.players[0].gold).toBe(1);
    expect(s.players[0].hand.length).toBe(h + 3);
    expect(types(s, 0)).not.toContain('windForge');
  });

  it('潮汐天文台：持钥匙者在选角阶段可见面朝下角色', () => {
    let s = setupAction({
      roles: ['mistwalker', 'broker', 'cartographer', 'oracle'],
      cities: [['tide_observatory'], [], [], []],
    });
    while (s.round === 1) s = act(s, getLegalActions(s, getPending(s)!.player)[0]);
    expect(s.keyHolder).toBe(0);
    expect(s.draft.observatorySeer).toBe(0);
    expect(getView(s, 0).draft.faceDownSeen).toEqual([s.draft.faceDownRemoved[0]]);
    expect(getView(s, 1).draft.faceDownSeen).toEqual([]);
  });

  it('旅人客栈：轮末金币为 0 则 +1', () => {
    let s = setupAction({
      roles: ['mistwalker', 'broker', 'cartographer', 'oracle'],
      cities: [[], [], [], ['wanderer_inn']],
      hands: [[], [], [], ['trade_buoy_market']],
      gold: [0, 0, 0, 0],
    });
    s = autoUntil(s, 3);
    s = act(s, { type: 'takeGold', player: 3 });
    s = act(s, { type: 'build', player: 3, uid: s.players[3].hand[0].uid });
    expect(s.players[3].gold).toBe(0);
    s = act(s, { type: 'endTurn', player: 3 });
    expect(s.round).toBe(2);
    expect(s.players[3].gold).toBe(1);
  });

  it('风暴堡垒不可征调（见守望官测试）；计分类奇观', () => {
    const s = setupAction({ roles: ['oracle', 'scholar', 'engineer', 'warden'] });
    s.players[0].city = [takeCard(s, 'drift_dock'), takeCard(s, 'trade_wharf'), takeCard(s, 'shrine_whisper_dais'), takeCard(s, 'guard_gale_battery')];
    s.players[1].city = [takeCard(s, 'mirror_garden'), takeCard(s, 'gilded_gate')];
    s.players[2].city = [takeCard(s, 'sunken_vault')];
    s.players[2].gold = 10;
    s.players[3].city = [takeCard(s, 'storm_bastion')];
    s.players[3].gold = 7;
    const sc = scoreGame(s);
    expect(sc[0].marvels).toBe(2); // 船坞：wharf(1) + dais(2)
    expect(sc[0].buildings).toBe(6 + 1 + 2 + 3);
    expect(sc[1].marvels).toBe(1 + 2);
    expect(sc[2].marvels).toBe(3);
    expect(sc[3].marvels).toBe(1);
  });

  it('天穹灯塔：五色奖励时补一种颜色', () => {
    const s = setupAction({ roles: ['oracle', 'scholar', 'engineer', 'warden'] });
    s.players[0].city = ['trade_wharf', 'shrine_rainbell', 'academy_star_pavilion', 'sky_lighthouse'].map((d) => takeCard(s, d));
    s.players[1].city = ['trade_buoy_market', 'shrine_whisper_dais', 'academy_chart_house', 'guard_cable_post', 'gilded_gate'].map((d) => takeCard(s, d));
    s.players[2].city = ['trade_exchange', 'shrine_crane', 'academy_compass_works', 'guard_gale_battery'].map((d) => takeCard(s, d));
    s.players[2].city.push(s.players[0].city.pop()!); // 灯塔给 2 号
    const sc = scoreGame(s);
    expect(sc[0].fiveSuits).toBe(0);
    expect(sc[1].fiveSuits).toBe(3);
    expect(sc[2].fiveSuits).toBe(3);
  });
});

describe('终局', () => {
  it('首个完成 +4、本轮其他完成 +2，本轮打完才结束，已完成者不可被征调', () => {
    const six = ['trade_wharf', 'shrine_rainbell', 'academy_star_pavilion', 'guard_lookout_mast', 'trade_buoy_market', 'shrine_whisper_dais'];
    const six2 = ['trade_exchange', 'shrine_crane', 'academy_compass_works', 'guard_gale_battery', 'academy_chart_house', 'guard_cable_post'];
    let s = setupAction({
      roles: ['mistwalker', 'broker', 'engineer', 'warden'],
      cities: [[], [], six, six2],
      hands: [[], [], ['trade_exchange'], ['shrine_cloister']],
      gold: [0, 0, 5, 5],
    });
    s = autoUntil(s, 2);
    s = act(s, { type: 'takeGold', player: 2 });
    s = act(s, { type: 'build', player: 2, uid: s.players[2].hand[0].uid });
    expect(s.players[2].completedOrder).toBe(1);
    expect(s.firstCompleter).toBe(2);
    expect(s.phase).toBe('action');
    s = act(s, { type: 'endTurn', player: 2 });
    s = act(s, { type: 'takeGold', player: 3 });
    expect(getLegalActions(s, 3).some((a) => a.type === 'wardenSeize' && a.target === 2)).toBe(false);
    s = act(s, { type: 'build', player: 3, uid: s.players[3].hand[0].uid });
    expect(s.players[3].completedOrder).toBe(2);
    s = act(s, { type: 'endTurn', player: 3 });
    expect(s.phase).toBe('gameOver');
    expect(getPending(s)).toBeNull();
    const sc = scoreGame(s);
    expect(sc[2].completion).toBe(4);
    expect(sc[3].completion).toBe(2);
    expect(sc[2].fiveSuits).toBe(0);
    const over = s.log.find((e) => e.type === 'gameOver');
    expect(over).toBeTruthy();
  });

  it('平分时最后一轮角色钟序高者胜', () => {
    const s = setupAction({ roles: ['oracle', 'scholar', 'engineer', 'warden'] });
    for (const p of s.players) p.city = [];
    s.players[0].city = [takeCard(s, 'trade_exchange')];
    s.players[3].city = [takeCard(s, 'shrine_crane')];
    const sc = scoreGame(s);
    expect(sc[3].rank).toBe(1);
    expect(sc[0].rank).toBe(2);
    expect(sc[2].rank).toBe(3);
    expect(sc[1].rank).toBe(4);
  });
});

describe('getView 不泄露信息', () => {
  it('他人手牌、未揭示角色、面朝下牌、牌堆不可见', () => {
    let s = newGame(5, 11, 0);
    const v0 = getView(s, 0);
    expect(v0.draft.available).not.toBeNull();
    const v1 = getView(s, 1);
    expect(v1.draft.available).toBeNull();
    const json = JSON.stringify(v1);
    expect(json).not.toContain('faceDownRemoved');
    expect(json).not.toContain('"deck"');
    expect(json.split('"hand"').length - 1).toBe(1);
    expect(v1.self.hand.length).toBe(4);
    for (const o of v1.opponents) expect((o as unknown as Record<string, unknown>).hand).toBeUndefined();

    s = act(s, getLegalActions(s, 0)[0]);
    const v1b = getView(s, 2);
    expect(v1b.events.some((e) => e.type === 'rolePicked')).toBe(false);
    expect(getView(s, 0).events.some((e) => e.type === 'rolePicked')).toBe(true);
    expect(v1b.opponents.find((o) => o.id === 0)!.revealedRole).toBeNull();
    expect(v1b.draft.seenAtPick).toBeNull();
    expect(getView(s, 0).draft.seenAtPick!.length).toBe(6);
  });

  it('他人抽牌候选不可见，自己的可见', () => {
    let s = setupAction({ roles: ['oracle', 'scholar', 'engineer', 'warden'] });
    s = act(s, { type: 'drawCards', player: 0 });
    expect(getView(s, 0).turn!.drawn.length).toBe(2);
    expect(getView(s, 1).turn!.drawn.length).toBe(0);
    expect(getView(s, 1).turnDrawnCount).toBe(2);
    expect(getView(s, 1).opponents.find((o) => o.id === 0)!.revealedRole).toBe('oracle');
    expect(getView(s, 0).opponents.find((o) => o.id === 3)!.revealedRole).toBeNull();
  });

  it('随机对局中任意时刻的视图都不含他人私密信息', () => {
    for (let seed = 1; seed <= 20; seed++) {
      let s = newGame(4 + (seed % 3), seed);
      let k = 0;
      while (getPending(s) && k < 400) {
        for (const p of s.players) {
          const v = getView(s, p.id);
          for (const o of v.opponents) {
            const real = s.players[o.id];
            expect(o.revealedRole).toBe(real.revealed ? real.role : null);
          }
          if (v.turn && v.turn.player !== p.id) expect(v.turn.drawn.length).toBe(0);
          for (const e of v.events) if (e.type === 'rolePicked') expect(e.player).toBe(p.id);
          const pend = getPending(s)!;
          if (!(s.phase === 'draft' && pend.player === p.id)) expect(v.draft.available).toBeNull();
        }
        s = act(s, getLegalActions(s, getPending(s)!.player)[(k * 7) % getLegalActions(s, getPending(s)!.player).length]);
        k++;
      }
    }
  });
});
