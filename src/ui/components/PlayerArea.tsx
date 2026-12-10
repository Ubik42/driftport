// 人类玩家区：桌沿城区条、底部身份面板、扇形手牌、主操作按钮组与步骤提示条，以及择留面板。
import { useMemo, useState, type CSSProperties, type DragEvent } from 'react';
import type { Action, Card, GameState, PlayerId } from '../../engine/types';
import { getBuildingDef, getLegalActions } from '../adapters/engine';
import { computeControls, stepPrompt, type Control, type HumanTurnInfo } from '../humanControls';
import { sameAction, useGame } from '../store';
import { BuildingCard, CityTile, roleInfo } from './Cards';
import { Modal } from './Modal';
import { SpeechBubble } from './Seat';
import { CardIconArt, CoinArt, RoleBadge } from './table/art';

export function useHumanInfo(s: GameState, me: PlayerId) {
  const legal = useMemo(() => getLegalActions(s, me), [s, me]);
  const info = useMemo(() => computeControls(s, me, legal), [s, me, legal]);
  return { legal, info };
}

/** 桌沿上的人类城区：7 个槽位，可把手牌拖入建造。 */
export function HumanCity({ s, me, info, style }: { s: GameState; me: PlayerId; info: HumanTurnInfo; style?: CSSProperties }) {
  const act = useGame((st) => st.act);
  const [over, setOver] = useState(false);
  const self = s.players[me];
  const target = s.config.targetCity ?? 7;
  const slots = Math.max(target, self.city.length);
  const canDrop = info.buildable.size > 0;
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    const a = info.buildable.get(Number(e.dataTransfer.getData('text/driftport-card')));
    if (a) act(a);
  };
  return (
    <div
      className={`hcity${over ? ' is-over' : ''}${canDrop ? ' can-drop' : ''}`}
      style={style}
      data-anchor={`city-${me}`}
      data-tour="city"
      onDragOver={(e) => {
        if (canDrop) {
          e.preventDefault();
          setOver(true);
        }
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
    >
      <div className="hcity-label">
        我的城区 <b>{self.city.length}</b>/{target}
        {canDrop && <span className="hcity-hint">点击发光的手牌或拖到这里建造</span>}
      </div>
      <div className="hcity-row">
        {Array.from({ length: slots }).map((_, i) => {
          const c = self.city[i];
          return c ? <CityTile key={c.uid} card={c} big /> : <div key={`e${i}`} className="ctile-empty ctile-empty-big">{i + 1}</div>;
        })}
      </div>
    </div>
  );
}

interface BandProps {
  s: GameState;
  me: PlayerId;
  info: HumanTurnInfo;
  onPicker(kind: 'announce' | 'swap' | 'seize'): void;
  draftHidden?: boolean;
  onReopenDraft?: () => void;
}

/** 左侧身份面板。 */
export function Identity({ s, me }: { s: GameState; me: PlayerId }) {
  const self = s.players[me];
  const bubble = useGame((st) => st.bubbles[me]);
  const t = s.turn?.player === me ? s.turn : null;
  const role = self.role;
  const fog = role != null && s.silencedRole === role && self.revealed;
  return (
    <div className="ident" data-anchor={`seat-${me}`} data-seat={me}>
      <SpeechBubble player={me} bubble={bubble} side="above" />
      <div className={`ident-role${role ? '' : ' is-none'}${fog ? ' is-fog' : ''}`} title={role ? `${roleInfo(role).order}·${roleInfo(role).name}\n${roleInfo(role).text}` : '尚未选角'}>
        {role ? (
          <>
            <div className="ident-role-art">
              <RoleBadge role={role} silenced={fog} />
            </div>
            <div className="ident-role-order">{roleInfo(role).order}</div>
          </>
        ) : (
          <div className="ident-role-q">?</div>
        )}
      </div>
      <div className="ident-main">
        <div className="ident-name">
          你 <span className="ident-sub">行会会长</span>
          {s.keyHolder === me && (
            <span className="seat-keymark" title="你持有潮汐钥匙：下一轮第一个选角">
              钥
            </span>
          )}
        </div>
        <div className="ident-rolename">
          {role ? (
            <>
              {roleInfo(role).name}
              <span className={`ident-tag${fog ? ' is-fog' : self.revealed ? ' is-open' : ''}`}>{fog ? '被雾封' : self.revealed ? '已揭示' : '暗置'}</span>
            </>
          ) : (
            <span className="muted">尚未选角</span>
          )}
        </div>
        <div className="ident-stats">
          <span className="stat stat-gold stat-lg" data-anchor={`gold-${me}`} title="金币">
            <CoinArt size={34} />
            <b>{self.gold}</b>
          </span>
          <span className="stat stat-hand" title="手牌">
            <CardIconArt size={28} />
            <b>{self.hand.length}</b>
          </span>
          {t && t.step === 'main' && <span className="ident-builds">可建 {t.buildsLeft}</span>}
        </div>
      </div>
    </div>
  );
}

/** 扇形手牌。 */
export function HandFan({ s, me, info, width }: { s: GameState; me: PlayerId; info: HumanTurnInfo; width: number }) {
  const act = useGame((st) => st.act);
  const hand = s.players[me].hand;
  const n = hand.length;
  const cardW = 118;
  const step = n > 1 ? Math.min(100, (width - cardW - 20) / (n - 1)) : 0;
  const spread = Math.min(4.5, 28 / Math.max(1, n));
  const mainStep = info.myTurn && s.turn?.step === 'main';
  return (
    <div className="hand" data-tour="hand" data-anchor={`hand-${me}`} style={{ width }}>
      {n === 0 && <div className="hand-empty">没有手牌</div>}
      {hand.map((c: Card, i) => {
        const a = info.buildable.get(c.uid);
        const reason = mainStep ? info.buildReason(c) : undefined;
        const mid = (n - 1) / 2;
        const off = i - mid;
        const x = width / 2 + off * step - cardW / 2;
        const rot = off * spread;
        const y = Math.abs(off) * Math.abs(off) * (spread * 0.55);
        return (
          <div
            key={c.uid}
            className={`hand-slot${a ? ' can-build' : ''}${reason ? ' is-blocked' : ''}`}
            style={{ left: x, ['--rot' as string]: `${rot}deg`, ['--dy' as string]: `${y}px`, zIndex: i + 1 }}
          >
            <BuildingCard card={c} playable={!!a} disabledReason={reason} costOverride={info.myTurn ? info.buildCost(c) : undefined} draggable={!!a} onClick={a ? () => act(a) : undefined} />
            <div className={`hand-hint${a ? ' ok' : ''}`}>{a ? '点击建造' : reason ?? ''}</div>
          </div>
        );
      })}
    </div>
  );
}

/** 右侧操作按钮组与提示条。 */
export function ActionPanel({ s, me, info, onPicker, draftHidden, onReopenDraft }: BandProps) {
  const act = useGame((st) => st.act);
  const prompt = stepPrompt(s, me);
  const run = (c: Control) => {
    if (!c.enabled) return;
    if (c.picker) onPicker(c.picker);
    else if (c.action) act(c.action);
  };
  const myDraft = s.phase === 'draft' && prompt.mine;
  return (
    <div className={`actions${prompt.mine ? ' is-mine' : ''}`}>
      <div className={`prompt${prompt.mine ? ' is-mine' : ''}`} role="status">
        <div className="prompt-title">{prompt.title}</div>
        {prompt.detail && <div className="prompt-detail">{prompt.detail}</div>}
      </div>
      {myDraft && draftHidden ? (
        <button type="button" className="abtn abtn-primary abtn-wide" onClick={onReopenDraft}>
          打开选角面板
        </button>
      ) : (
        <div className="abtns">
          {info.controls.map((c) => (
            <button
              key={c.key}
              type="button"
              className={`abtn abtn-${c.enabled ? c.tone ?? 'secondary' : 'off'}`}
              disabled={!c.enabled}
              title={c.enabled ? (c.hotkey ? `${c.label}（快捷键 ${c.hotkey}）` : c.label) : `${c.label}：${c.reason ?? '不可用'}`}
              aria-label={c.enabled ? c.label : `${c.label}（${c.reason ?? '不可用'}）`}
              onClick={() => run(c)}
            >
              <span className="abtn-label">
                {c.label}
                {c.hotkey && <kbd>{c.hotkey}</kbd>}
              </span>
              {!c.enabled && c.reason && <span className="abtn-reason">{c.reason}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** 抽牌择留 / 织图择留面板。 */
export function KeepPanel({ s, me, legal }: { s: GameState; me: PlayerId; legal: Action[] }) {
  const act = useGame((st) => st.act);
  const t = s.turn!;
  const [sel, setSel] = useState<number[]>([]);
  const cart = t.step === 'cartographerKeep';
  const toggle = (uid: number) => setSel((v) => (v.includes(uid) ? v.filter((x) => x !== uid) : cart || v.length < t.keepCount ? [...v, uid] : [...v.slice(1), uid]));
  const candidate: Action = { type: 'keepCards', player: me, uids: sel };
  const ok = legal.some((a) => sameAction(a, candidate));
  const discards = t.drawn.length - sel.length;
  const city = s.players[me].city;
  const dup = (c: Card) => city.some((x) => x.defId === c.defId);
  // 弃牌换金上限：规则 v0.2 为 1 金。
  const cartGold = Math.min(1, discards);
  return (
    <Modal open title={cart ? '织图：选择保留的牌' : `挑选保留 ${t.keepCount} 张`} className="keep-modal" wide>
      <p className="keep-sub">
        {cart ? `保留任意张，弃掉的牌换金（上限 1 金）。当前弃 ${discards} 张 → +${cartGold} 金` : `已选 ${sel.length}/${t.keepCount}。点击卡牌选择，再点确认。`}
      </p>
      <div className="keep-row">
        {t.drawn.map((c) => {
          let cost = 0;
          try { cost = getBuildingDef(c.defId).cost; } catch { /* */ }
          const tag = dup(c) ? '城区已有同名' : cost > s.players[me].gold ? `需 ${cost} 金` : undefined;
          return (
            <div key={c.uid} className={`keep-card${sel.includes(c.uid) ? ' is-on' : ''}`}>
              <BuildingCard card={c} size="keep" selected={sel.includes(c.uid)} onClick={() => toggle(c.uid)} tag={tag} />
              <div className="keep-check">{sel.includes(c.uid) ? '✓ 保留' : cart ? '弃掉' : ''}</div>
            </div>
          );
        })}
      </div>
      <div className="modal-actions">
        <button type="button" className="abtn abtn-primary" disabled={!ok} title={ok ? undefined : `需要选择 ${t.keepCount} 张`} onClick={() => ok && act(candidate)}>
          <span className="abtn-label">确认保留</span>
          {!ok && <span className="abtn-reason">还需选择 {Math.max(0, t.keepCount - sel.length)} 张</span>}
        </button>
      </div>
    </Modal>
  );
}

/** 兼容旧接口：整体玩家区（纵向布局也使用）。 */
export function PlayerArea({ s, me, onPicker, draftHidden, onReopenDraft, handWidth = 880 }: Omit<BandProps, 'info'> & { handWidth?: number }) {
  const { legal, info } = useHumanInfo(s, me);
  const t = info.myTurn ? s.turn : null;
  const keeping = t && (t.step === 'drawKeep' || t.step === 'cartographerKeep');
  return (
    <>
      <Identity s={s} me={me} />
      <HandFan s={s} me={me} info={info} width={handWidth} />
      <ActionPanel s={s} me={me} info={info} onPicker={onPicker} draftHidden={draftHidden} onReopenDraft={onReopenDraft} />
      {keeping && t && <KeepPanel key={t.step + t.drawn.map((c) => c.uid).join(',')} s={s} me={me} legal={legal} />}
    </>
  );
}
