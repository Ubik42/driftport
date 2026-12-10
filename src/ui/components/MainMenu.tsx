import { motion } from 'motion/react';
import { NpcPortrait, TableBackground } from '../adapters/art';
import { PERSONAS, personaById } from '../adapters/content';
import { DIFFICULTY_LABEL, type Difficulty } from '../labels';
import { randomSeed, useGame } from '../store';

export function MainMenu() {
  const setup = useGame((s) => s.setup);
  const { setSetup, startGame, setScreen, setSettingsOpen } = useGame.getState();
  const aiSeats = setup.spectate ? setup.playerCount : setup.playerCount - 1;

  const setPersona = (i: number, id: string) => {
    const next = [...setup.personaChoice];
    next[i] = id;
    setSetup({ personaChoice: next });
  };

  return (
    <div className="menu-screen">
      <div className="table-bg">
        <TableBackground />
      </div>
      <motion.div className="menu-card" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
        <div className="menu-title">
          <h1>浮港议会</h1>
          <div className="menu-sub">Driftport · 云海港城的暗选与营造</div>
        </div>

        <div className="form-grid">
          <div className="field">
            <label>人数</label>
            <div className="seg-group">
              {([4, 5, 6] as const).map((n) => (
                <button key={n} type="button" className={`seg${setup.playerCount === n ? ' is-on' : ''}`} onClick={() => setSetup({ playerCount: n })}>
                  {n} 人
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label>AI 难度</label>
            <div className="seg-group">
              {(Object.keys(DIFFICULTY_LABEL) as Difficulty[]).map((d) => (
                <button key={d} type="button" className={`seg${setup.difficulty === d ? ' is-on' : ''}`} onClick={() => setSetup({ difficulty: d })}>
                  {DIFFICULTY_LABEL[d]}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label htmlFor="seed">种子</label>
            <div className="seed-row">
              <input
                id="seed"
                type="number"
                value={setup.seed}
                onChange={(e) => setSetup({ seed: Math.max(0, Math.floor(Number(e.target.value) || 0)) })}
              />
              <button type="button" className="btn btn-ghost" onClick={() => setSetup({ seed: randomSeed() })}>
                随机
              </button>
            </div>
          </div>

          <div className="field">
            <label>模式</label>
            <label className="toggle">
              <input type="checkbox" checked={setup.spectate} onChange={(e) => setSetup({ spectate: e.target.checked })} />
              观战模式（全部由 AI 对弈）
            </label>
          </div>
        </div>

        <div className="field">
          <label>对手人设（{aiSeats} 位）</label>
          <div className="persona-grid">
            {Array.from({ length: aiSeats }).map((_, i) => {
              const id = setup.personaChoice[i] ?? 'random';
              const p = id !== 'random' ? personaById(id) : undefined;
              return (
                <div key={i} className="persona-slot" style={{ ['--pc' as string]: p?.color ?? 'var(--line)' }}>
                  <div className="persona-portrait">{p ? <NpcPortrait id={p.portrait} /> : <span className="q">?</span>}</div>
                  <select value={id} onChange={(e) => setPersona(i, e.target.value)} aria-label={`第 ${i + 1} 位对手`}>
                    <option value="random">随机</option>
                    {PERSONAS.map((pp) => (
                      <option key={pp.id} value={pp.id}>
                        {pp.name} · {pp.title}
                      </option>
                    ))}
                  </select>
                  <div className="persona-bio">{p ? p.bio : '开局时随机分配，不重复。'}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="menu-actions">
          <button type="button" className="btn btn-ghost" onClick={() => setScreen('rules')}>
            规则说明
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => setSettingsOpen(true)}>
            设置
          </button>
          <button type="button" className="btn btn-gold btn-lg" onClick={() => startGame()}>
            {setup.spectate ? '开始观战' : '开始对局'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
