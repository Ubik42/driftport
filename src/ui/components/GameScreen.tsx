import { useEffect, useMemo, useState } from 'react';
import { TableBackground } from '../adapters/art';
import { getLegalActions, getPending } from '../adapters/engine';
import { computeControls } from '../humanControls';
import { SPEEDS } from '../labels';
import { useGame } from '../store';
import { CenterBoard } from './CenterBoard';
import { FxLayer } from './FxLayer';
import { IconGear, IconLog, IconPause, IconPlay, IconStep } from './Icons';
import { LogPanel } from './LogPanel';
import { DraftPanel, TargetPicker } from './Pickers';
import { PlayerArea } from './PlayerArea';
import { ScoreBoard } from './ScoreBoard';
import { Seat } from './Seat';

/** AI 节奏驱动：非人类待决时按速度延迟调用 aiStep。 */
function useDriver() {
  const game = useGame((s) => s.game);
  const humanId = useGame((s) => s.humanId);
  const paused = useGame((s) => s.paused);
  const speed = useGame((s) => s.speed);
  const aiStep = useGame((s) => s.aiStep);
  useEffect(() => {
    if (!game || paused) return;
    const pend = getPending(game);
    if (!pend || pend.player === humanId) return;
    const base = pend.phase === 'draft' ? 650 : pend.step === 'basic' || pend.step === 'announce' ? 1000 : 850;
    const t = setTimeout(aiStep, base / speed);
    return () => clearTimeout(t);
  }, [game, paused, speed, humanId, aiStep]);
}

export function GameScreen() {
  const game = useGame((s) => s.game)!;
  const humanId = useGame((s) => s.humanId);
  const personas = useGame((s) => s.personas);
  const speed = useGame((s) => s.speed);
  const paused = useGame((s) => s.paused);
  const showThoughts = useGame((s) => s.showThoughts);
  const { setSpeed, setPaused, setShowThoughts, aiStep, toMenu, setSettingsOpen, act } = useGame.getState();
  const [picker, setPicker] = useState<'announce' | 'swap' | 'seize' | null>(null);
  const [draftHidden, setDraftHidden] = useState(false);
  const [scoreOpen, setScoreOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(true);
  useDriver();

  const spectate = humanId == null;
  const pend = getPending(game);
  const myPick = !spectate && game.phase === 'draft' && pend?.player === humanId;

  // 每轮重新显示选角弹层
  useEffect(() => {
    if (myPick) setDraftHidden(false);
  }, [myPick, game.round]);

  // 终局时打开计分面板
  useEffect(() => {
    if (game.phase === 'gameOver') {
      const t = setTimeout(() => setScoreOpen(true), 900);
      return () => clearTimeout(t);
    }
    setScoreOpen(false);
  }, [game.phase]);

  // 键盘快捷键
  const controls = useMemo(() => (humanId == null ? null : computeControls(game, humanId, getLegalActions(game, humanId))), [game, humanId]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.ctrlKey || e.metaKey || e.altKey) return;
      if (picker) return;
      const k = e.key.toLowerCase();
      if (k === ' ' && spectate) {
        e.preventDefault();
        setPaused(!paused);
        return;
      }
      if (!controls) return;
      const map: Record<string, string> = { g: 'takeGold', d: 'drawCards', e: 'endTurn' };
      const c = controls.controls.find((x) => x.key === map[k]);
      if (c?.enabled && c.action) act(c.action);
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [controls, picker, spectate, paused, setPaused, act]);

  // 座位排布：人类在底部，其余按顺时针排在左、上、右
  const n = game.players.length;
  const others = spectate ? game.players.map((p) => p.id) : Array.from({ length: n - 1 }, (_, i) => (humanId! + 1 + i) % n);
  let left: number[] = [], top: number[] = [], right: number[] = [], bottom: number[] = [];
  if (spectate) {
    const half = Math.ceil(n / 2);
    top = others.slice(0, half);
    bottom = others.slice(half).reverse();
  } else {
    // 顺时针：左列自下而上，顶部自左向右，右列自上而下
    const side = others.length >= 5 ? 2 : 1;
    left = others.slice(0, side).reverse();
    right = others.slice(others.length - side);
    top = others.slice(side, others.length - side);
  }
  const seat = (id: number) => <Seat key={id} s={game} id={id} persona={personas[id]} />;

  return (
    <div className={`game-screen${logOpen ? ' with-log' : ''}`}>
      <div className="table-bg">
        <TableBackground />
      </div>
      <header className="topbar">
        <div className="brand">
          浮港议会 <span className="brand-en">Driftport</span>
        </div>
        <div className="topbar-mid">
          {spectate && <span className="tag tag-teal">观战模式</span>}
          <span className="tag">第 {game.round} 轮</span>
          <div className="speed-group" role="group" aria-label="AI 速度">
            {SPEEDS.map((v) => (
              <button key={v} type="button" className={`seg${speed === v ? ' is-on' : ''}`} onClick={() => setSpeed(v)}>
                {v}x
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-icon" onClick={() => setPaused(!paused)} title={paused ? '继续 AI' : '暂停 AI'}>
            {paused ? <IconPlay /> : <IconPause />}
            {paused ? '继续' : '暂停'}
          </button>
          <button type="button" className="btn btn-icon" disabled={!paused || !pend || pend.player === humanId} onClick={aiStep} title={paused ? '执行一步 AI 行动' : '先暂停才能单步'}>
            <IconStep />
            单步
          </button>
          <label className="toggle toggle-thoughts" title="在 AI 行动时显示它的决策理由">
            <input type="checkbox" checked={showThoughts} onChange={(e) => setShowThoughts(e.target.checked)} />
            思考气泡
          </label>
        </div>
        <div className="topbar-right">
          <button type="button" className={`btn btn-icon${logOpen ? ' is-on' : ''}`} onClick={() => setLogOpen(!logOpen)} title="日志">
            <IconLog />
          </button>
          <button type="button" className="btn btn-icon" onClick={() => setSettingsOpen(true)} title="设置">
            <IconGear />
          </button>
          {game.phase === 'gameOver' && (
            <button type="button" className="btn btn-gold" onClick={() => setScoreOpen(true)}>
              计分
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={toMenu}>
            退出
          </button>
        </div>
      </header>

      <main className={`table${spectate ? ' is-spectate' : ''}`}>
        {left.length > 0 && <div className="area-left">{left.map(seat)}</div>}
        <div className="area-top">{top.map(seat)}</div>
        {right.length > 0 && <div className="area-right">{right.map(seat)}</div>}
        <div className="area-center">
          <CenterBoard s={game} me={humanId} />
          {myPick && draftHidden && (
            <button type="button" className="btn btn-gold draft-reopen" onClick={() => setDraftHidden(false)}>
              回到选角
            </button>
          )}
        </div>
        {spectate ? (
          <div className="area-bottom seats-bottom">{bottom.map(seat)}</div>
        ) : (
          <div className="area-bottom">
            <PlayerArea s={game} me={humanId!} onPicker={setPicker} />
          </div>
        )}
      </main>

      {logOpen && <LogPanel />}

      {!spectate && <TargetPicker s={game} me={humanId!} kind={picker} onClose={() => setPicker(null)} />}
      {myPick && !draftHidden && <DraftPanel s={game} me={humanId!} onHide={() => setDraftHidden(true)} />}
      <ScoreBoard s={game} me={humanId} personas={personas} open={scoreOpen} onClose={() => setScoreOpen(false)} />
      <FxLayer />
    </div>
  );
}
