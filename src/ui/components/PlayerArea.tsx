import { useMemo, useState, type DragEvent } from 'react';
import type { Action, GameState, PlayerId } from '../../engine/types';
import { getLegalActions } from '../adapters/engine';
import { roleName } from '../events';
import { computeControls, type Control } from '../humanControls';
import { sameAction, useGame } from '../store';
import { BuildingCard } from './Cards';
import { IconCards, IconCoin, IconKey } from './Icons';
import { SpeechBubble } from './Seat';

interface Props {
  s: GameState;
  me: PlayerId;
  onPicker(kind: 'announce' | 'swap' | 'seize'): void;
}

export function PlayerArea({ s, me, onPicker }: Props) {
  const act = useGame((st) => st.act);
  const fresh = useGame((st) => st.freshUids);
  const bubble = useGame((st) => st.bubbles[me]);
  const legal = useMemo(() => getLegalActions(s, me), [s, me]);
  const info = useMemo(() => computeControls(s, me, legal), [s, me, legal]);
  const self = s.players[me];
  const t = info.myTurn ? s.turn : null;
  const [dragOver, setDragOver] = useState(false);

  const run = (c: Control) => {
    if (!c.enabled) return;
    if (c.picker) onPicker(c.picker);
    else if (c.action) act(c.action);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const uid = Number(e.dataTransfer.getData('text/driftport-card'));
    const a = info.buildable.get(uid);
    if (a) act(a);
  };

  const keeping = t && (t.step === 'drawKeep' || t.step === 'cartographerKeep');

  return (
    <div className={`player-area${info.myTurn ? ' is-myturn' : ''}`} data-seat={me}>
      <SpeechBubble player={me} bubble={bubble} />
      <div className="pa-top">
        <div className="pa-stats">
          <span className="pa-gold" title="金币">
            <IconCoin /> {self.gold}
          </span>
          <span title="手牌">
            <IconCards /> {self.hand.length}
          </span>
          {s.keyHolder === me && (
            <span className="key-badge" title="你持有潮汐钥匙">
              <IconKey />
            </span>
          )}
          <span className="role-chip">{self.role ? `角色：${roleName(self.role)}${self.revealed ? '' : '（暗置）'}` : '尚未选角'}</span>
          {t?.silenced && <span className="role-chip is-fog">被雾封</span>}
          {t && t.step === 'main' && <span className="muted small">可建造 {t.buildsLeft} 座</span>}
        </div>
        <div className="action-bar">
          {info.controls.map((c) => (
            <button
              key={c.key}
              type="button"
              className={`btn${c.key === 'endTurn' ? ' btn-gold' : c.picker ? ' btn-teal' : ''}`}
              disabled={!c.enabled}
              title={c.enabled ? (c.hotkey ? `快捷键 ${c.hotkey}` : c.label) : c.reason}
              aria-label={c.enabled ? c.label : `${c.label}（${c.reason ?? '不可用'}）`}
              onClick={() => run(c)}
            >
              {c.label}
              {c.hotkey && <kbd>{c.hotkey}</kbd>}
              {!c.enabled && c.reason && <span className="btn-reason">{c.reason}</span>}
            </button>
          ))}
        </div>
      </div>

      {keeping && t && <KeepPanel key={t.step + t.drawn.map((c) => c.uid).join(',')} s={s} me={me} legal={legal} />}

      <div className="pa-rows">
        <div
          className={`pa-city drop-zone${dragOver ? ' is-over' : ''}${info.buildable.size ? ' can-drop' : ''}`}
          onDragOver={(e) => {
            if (info.buildable.size) {
              e.preventDefault();
              setDragOver(true);
            }
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
        >
          <div className="row-label">
            我的城区 {self.city.length}/{s.config.targetCity ?? 7}
            {info.buildable.size > 0 && <span className="muted small"> · 拖入或点击手牌建造</span>}
          </div>
          <div className="card-row">
            {self.city.map((c) => (
              <BuildingCard key={c.uid} card={c} size="city" fresh={fresh.includes(c.uid)} />
            ))}
            {!self.city.length && <div className="empty-slot">在此建造</div>}
          </div>
        </div>
        <div className="pa-hand">
          <div className="row-label">手牌</div>
          <div className="card-row">
            {self.hand.map((c) => {
              const a = info.buildable.get(c.uid);
              const reason = info.buildReason(c);
              return (
                <BuildingCard
                  key={c.uid}
                  card={c}
                  playable={!!a}
                  disabledReason={info.myTurn && s.turn?.step === 'main' ? reason : undefined}
                  costOverride={info.myTurn ? info.buildCost(c) : undefined}
                  draggable={!!a}
                  onClick={a ? () => act(a) : undefined}
                />
              );
            })}
            {!self.hand.length && <div className="empty-slot">没有手牌</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

function KeepPanel({ s, me, legal }: { s: GameState; me: PlayerId; legal: Action[] }) {
  const act = useGame((st) => st.act);
  const t = s.turn!;
  const [sel, setSel] = useState<number[]>([]);
  const cart = t.step === 'cartographerKeep';
  const toggle = (uid: number) => setSel((v) => (v.includes(uid) ? v.filter((x) => x !== uid) : cart || v.length < t.keepCount ? [...v, uid] : [...v.slice(1), uid]));
  const candidate: Action = { type: 'keepCards', player: me, uids: sel };
  const ok = legal.some((a) => sameAction(a, candidate));
  const discards = t.drawn.length - sel.length;
  return (
    <div className="keep-panel">
      <div className="keep-title">
        {cart ? `织图：保留任意张，弃 1 张得 1 金（最多 2 金）。当前弃 ${discards} 张 → +${Math.min(2, discards)} 金` : `挑选保留 ${t.keepCount} 张（已选 ${sel.length}）`}
      </div>
      <div className="card-row">
        {t.drawn.map((c) => (
          <BuildingCard key={c.uid} card={c} selected={sel.includes(c.uid)} onClick={() => toggle(c.uid)} />
        ))}
      </div>
      <button type="button" className="btn btn-gold" disabled={!ok} title={ok ? undefined : `需要选择 ${t.keepCount} 张`} onClick={() => ok && act(candidate)}>
        确认保留
      </button>
    </div>
  );
}
