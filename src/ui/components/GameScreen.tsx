import { useEffect, useMemo, useState } from 'react';
import { TableBackground } from '../adapters/art';
import { getLegalActions, getPending } from '../adapters/engine';
import { roleName } from '../events';
import { computeControls } from '../humanControls';
import { SPEEDS } from '../labels';
import { useGame } from '../store';
import { CenterBoard, TableObjects } from './CenterBoard';
import { FxLayer } from './FxLayer';
import { IconGear, IconLog, IconPause, IconPlay, IconStep } from './Icons';
import { LogPanel, LogTicker } from './LogPanel';
import { DraftPanel, TargetPicker } from './Pickers';
import { ActionPanel, HandFan, HumanCity, Identity, KeepPanel, useHumanInfo } from './PlayerArea';
import { ScoreBoard } from './ScoreBoard';
import { Seat } from './Seat';
import { NpcFace, TableTopArt } from './table/art';
import { keySpot, tableGeometry, useStage } from './table/layout';
import '../styles/table.css';
import '../styles/hud.css';
import '../styles/cards.css';
import '../styles/narrow.css';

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
    // 动画节拍由 aiStep 内部等待；这里只留"思考"停顿，回合内的小决策更短，避免拖沓
    const base = pend.phase === 'draft' ? 450 : pend.step === 'basic' || pend.step === 'announce' ? 750 : 450;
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
  const [logOpen, setLogOpen] = useState(false);
  const stage = useStage();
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
      if (k === 'l') {
        setLogOpen((v) => !v);
        return;
      }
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

  // 座位顺序：人类在下方正中，其余按顺时针从人类左手边开始
  const n = game.players.length;
  const order = spectate ? game.players.map((p) => p.id) : Array.from({ length: n - 1 }, (_, i) => (humanId! + 1 + i) % n);
  const { w, h, narrow, scale } = stage;
  const geo = useMemo(() => tableGeometry(w, h, order, spectate), [w, h, order.join(','), spectate]); // eslint-disable-line react-hooks/exhaustive-deps
  const keyPos = keySpot(geo, game.keyHolder, humanId);

  const actor = pend && game.phase !== 'gameOver' ? pend.player : null;
  const actorRole = actor != null && game.phase === 'action' && game.turn ? game.turn.role : null;
  const phaseText = game.phase === 'draft' ? '选角阶段' : game.phase === 'action' ? '行动阶段' : '终局';

  const stageStyle = narrow ? undefined : { width: w, height: h, transform: `scale(${scale})` };
  const handWidth = narrow ? Math.max(280, w - 24) : Math.max(480, w - 792);

  return (
    <div className={`gs ${narrow ? 'gs-narrow' : 'gs-wide'}${spectate ? ' is-spectate' : ''}`}>
      <div className="table-bg">
        <TableBackground />
      </div>
      <div className="stage" style={stageStyle}>
        <header className="hud-top">
          <div className="hud-brand">
            浮港议会 <span>Driftport</span>
          </div>
          <div className="hud-status">
            {spectate && <span className="hud-chip is-teal">观战</span>}
            <span className="hud-chip">
              第 <b>{game.round}</b> 轮
            </span>
            <span className="hud-chip">{phaseText}</span>
            {actor != null && (
              <span className={`hud-actor${actor === humanId ? ' is-me' : ''}`}>
                <span className="mini-face">{personas[actor] ? <NpcFace id={personas[actor]!.portrait} /> : <span className="portrait-you">你</span>}</span>
                <span>
                  {actor === humanId ? '轮到你' : game.players[actor].name}
                  {actorRole && <em> · {roleName(actorRole)}</em>}
                  {game.phase === 'draft' && <em> · 选角</em>}
                </span>
              </span>
            )}
          </div>
          <div className="hud-tools" data-tour="controls">
            <div className="hud-seg" role="group" aria-label="AI 速度">
              {SPEEDS.map((v) => (
                <button key={v} type="button" className={speed === v ? 'is-on' : ''} onClick={() => setSpeed(v)} title={`AI 速度 ${v}x`}>
                  {v}x
                </button>
              ))}
            </div>
            <button type="button" className="tbtn" onClick={() => setPaused(!paused)} title={paused ? '继续 AI' : '暂停 AI'}>
              {paused ? <IconPlay /> : <IconPause />}
              <span>{paused ? '继续' : '暂停'}</span>
            </button>
            <button type="button" className="tbtn" disabled={!paused || !pend || pend.player === humanId} onClick={aiStep} title={paused ? '执行一步 AI 行动' : '先暂停才能单步'}>
              <IconStep />
              <span>单步</span>
            </button>
            <label className="tbtn tbtn-toggle" title="AI 行动时显示它的决策理由">
              <input type="checkbox" checked={showThoughts} onChange={(e) => setShowThoughts(e.target.checked)} />
              <span>思考</span>
            </label>
            <button type="button" className={`tbtn${logOpen ? ' is-on' : ''}`} onClick={() => setLogOpen(!logOpen)} title="对局日志（L）">
              <IconLog />
              <span>日志</span>
            </button>
            <button type="button" className="tbtn" onClick={() => setSettingsOpen(true)} title="设置">
              <IconGear />
            </button>
            {game.phase === 'gameOver' && (
              <button type="button" className="tbtn tbtn-gold" onClick={() => setScoreOpen(true)}>
                计分
              </button>
            )}
            <button type="button" className="tbtn tbtn-exit" onClick={toMenu} title="退出到主菜单">
              退出
            </button>
          </div>
        </header>

        <main className="board">
          {!narrow && (
            <div className="tabletop" style={{ left: geo.table.left, top: geo.table.top, width: geo.table.width, height: geo.table.height }}>
              <TableTopArt className="tabletop-art" width={geo.table.width} height={geo.table.height} />
            </div>
          )}
          <div className="seats">
            {order.map((id) => {
              const pos = geo.seats[id];
              return (
                <Seat
                  key={id}
                  s={game}
                  id={id}
                  me={humanId}
                  persona={personas[id]}
                  side={narrow ? 'bottom' : pos.side}
                  bubbleAt={narrow ? 'above' : pos.bubble}
                  style={narrow ? undefined : { left: pos.x, top: pos.y }}
                />
              );
            })}
          </div>
          <div className="centerpiece">
            <CenterBoard
              s={game}
              me={humanId}
              personas={personas}
              size={narrow ? Math.min(380, w - 20) : geo.dial.size}
              style={narrow ? undefined : { left: geo.dial.cx - geo.dial.size / 2, top: geo.dial.cy - geo.dial.size / 2, width: geo.dial.size, height: geo.dial.size }}
            />
            <div className="tobjs">
              <TableObjects s={game} me={humanId} bank={geo.bank} deck={geo.deck} discard={geo.discard} keyPos={keyPos} />
            </div>
          </div>
          {!spectate && <HumanZone narrow={narrow} handWidth={handWidth} cityPos={geo.humanCity} onPicker={setPicker} draftHidden={myPick && draftHidden} onReopenDraft={() => setDraftHidden(false)} />}
        </main>

        <LogTicker onOpen={() => setLogOpen(true)} />
        <LogPanel open={logOpen} onClose={() => setLogOpen(false)} />
      </div>
      <FxLayer />
      {/* 模态层：与舞台同比例缩放，叠在动效层（z 45）之上 */}
      <div className="stage stage-overlay" style={stageStyle}>
        {!spectate && <TargetPicker s={game} me={humanId!} kind={picker} onClose={() => setPicker(null)} personas={personas} />}
        {myPick && !draftHidden && <DraftPanel s={game} me={humanId!} onHide={() => setDraftHidden(true)} personas={personas} />}
        {!spectate && <HumanKeep />}
        <ScoreBoard s={game} me={humanId} personas={personas} open={scoreOpen} onClose={() => setScoreOpen(false)} />
      </div>
    </div>
  );
}

function HumanZone({
  narrow,
  handWidth,
  cityPos,
  onPicker,
  draftHidden,
  onReopenDraft,
}: {
  narrow: boolean;
  handWidth: number;
  cityPos: { x: number; y: number };
  onPicker(k: 'announce' | 'swap' | 'seize'): void;
  draftHidden: boolean;
  onReopenDraft(): void;
}) {
  const s = useGame((st) => st.game)!;
  const me = useGame((st) => st.humanId)!;
  const { info } = useHumanInfo(s, me);
  return (
    <>
      <HumanCity s={s} me={me} info={info} style={narrow ? undefined : { left: cityPos.x, top: cityPos.y }} />
      <div className={`band${info.myTurn ? ' is-myturn' : ''}`}>
        <Identity s={s} me={me} />
        <HandFan s={s} me={me} info={info} width={handWidth} />
        <ActionPanel s={s} me={me} info={info} onPicker={onPicker} draftHidden={draftHidden} onReopenDraft={onReopenDraft} />
      </div>
    </>
  );
}

/** 抽牌择留面板（放在模态层）。 */
function HumanKeep() {
  const s = useGame((st) => st.game)!;
  const me = useGame((st) => st.humanId)!;
  const { legal, info } = useHumanInfo(s, me);
  const t = info.myTurn ? s.turn : null;
  if (!t || (t.step !== 'drawKeep' && t.step !== 'cartographerKeep')) return null;
  return <KeepPanel key={t.step + t.drawn.map((c) => c.uid).join(',')} s={s} me={me} legal={legal} />;
}
