// 选角面板与宣告 / 交换 / 征调目标选择弹层。
import type { Persona } from '../../content/types';
import type { Action, GameState, PlayerId, RoleId } from '../../engine/types';
import { getBuildingDef, getLegalActions, getView } from '../adapters/engine';
import { buildingName } from '../events';
import { ROLE_ORDER } from '../labels';
import { useGame } from '../store';
import { BuildingCard, RoleCard, roleInfo } from './Cards';
import { Modal } from './Modal';
import { CardIconArt, CoinArt, NpcFace, RoleBadge } from './table/art';

interface Props {
  s: GameState;
  me: PlayerId;
  kind: 'announce' | 'swap' | 'seize' | null;
  onClose(): void;
  personas?: (Persona | null)[];
}

function Face({ id, personas }: { id: PlayerId; personas?: (Persona | null)[] }) {
  const p = personas?.[id];
  return <span className="mini-face">{p ? <NpcFace id={p.portrait} /> : <span className="portrait-you">你</span>}</span>;
}

export function TargetPicker({ s, me, kind, onClose, personas }: Props) {
  const act = useGame((st) => st.act);
  const legal = kind ? getLegalActions(s, me) : [];
  const run = (a: Action) => {
    act(a);
    onClose();
  };
  let title = '';
  let sub = '';
  let body = null;
  if (kind === 'announce') {
    const isMist = s.turn?.role === 'mistwalker';
    title = isMist ? '雾封哪个角色？' : '点名哪个角色？';
    sub = isMist ? '被雾封的角色本轮无能力、无颜色收入。宣告针对角色，不针对玩家。' : '该角色持有者揭示时，立刻付你 min(4, 其金币) 金。';
    body = (
      <div className="picker-roles">
        {ROLE_ORDER.map((role: RoleId) => {
          const a = legal.find((x) => (x.type === 'announceSilence' || x.type === 'announceBroker') && x.target === role);
          const removed = s.draft.faceUpRemoved.includes(role);
          const mine = s.players[me].role === role;
          let note = '';
          if (mine) note = '你自己';
          else if (removed) note = '面朝上移除';
          else if (role === s.silencedRole) note = '已被雾封';
          else if (!a) note = isMist ? '钟序须为 2–8' : '钟序须为 3–8';
          return <RoleCard key={role} role={role} size="small" muted={!a || removed} note={note || undefined} onClick={a ? () => run(a) : undefined} />;
        })}
      </div>
    );
  } else if (kind === 'swap') {
    title = '与谁交换 1 张随机手牌？';
    sub = '双方各给出 1 张随机手牌。手牌为空的玩家不能被选。';
    const opts = legal.filter((a): a is Extract<Action, { type: 'cartographerSwap' }> => a.type === 'cartographerSwap');
    body = (
      <div className="picker-players">
        {s.players
          .filter((p) => p.id !== me)
          .map((p) => {
            const a = opts.find((o) => o.target === p.id);
            return (
              <button key={p.id} type="button" className="pplayer" disabled={!a} onClick={() => a && run(a)} title={a ? `与 ${p.name} 交换` : '对方手牌为空'}>
                <Face id={p.id} personas={personas} />
                <span className="pplayer-name">{p.name}</span>
                <span className="pplayer-stat">
                  <CardIconArt size={20} /> {p.hand.length}
                  <CoinArt size={20} /> {p.gold}
                </span>
                {!a && <span className="pplayer-why">手牌为空</span>}
              </button>
            );
          })}
      </div>
    );
  } else if (kind === 'seize') {
    title = '征调哪座建筑？';
    sub = `支付（费用 − 1）金，把目标建筑移入弃牌堆。你有 ${s.players[me].gold} 金。`;
    const opts = legal.filter((a): a is Extract<Action, { type: 'wardenSeize' }> => a.type === 'wardenSeize');
    body = (
      <div className="picker-seize">
        {s.players
          .filter((p) => p.id !== me)
          .map((p) => {
            const mine = opts.filter((o) => o.target === p.id);
            const why =
              p.revealed && p.role === 'oracle' && s.silencedRole !== 'oracle'
                ? '风祭司持有者免疫征调'
                : p.city.length >= (s.config.targetCity ?? 7)
                  ? '城区已建满，不能征调'
                  : !p.city.length
                    ? '尚无建筑'
                    : !mine.length
                      ? '没有可征调的建筑'
                      : '';
            return (
              <div key={p.id} className={`seize-row${why ? ' is-muted' : ''}`}>
                <div className="seize-who">
                  <Face id={p.id} personas={personas} />
                  <b>{p.name}</b>
                  {why && <span className="seize-why">{why}</span>}
                </div>
                <div className="seize-cards">
                  {p.city.map((c) => {
                    const a = mine.find((o) => o.uid === c.uid);
                    let cost = 0;
                    let marvel: string | undefined;
                    try { const d = getBuildingDef(c.defId); cost = d.cost; marvel = d.marvel; } catch { /* */ }
                    const no = why || (marvel === 'storm_bastion' ? '风暴堡垒不能被征调' : cost > 3 ? '费用高于 3' : cost - 1 > s.players[me].gold ? `金币不足（需 ${cost - 1}）` : '不可征调');
                    return (
                      <div key={c.uid} className={`seize-card${a ? ' is-ok' : ' is-muted'}`} title={a ? `支付 ${cost - 1} 金征调 ${buildingName(c.defId)}` : no}>
                        <BuildingCard card={c} size="city" onClick={a ? () => run(a) : undefined} />
                        <div className="seize-cost">{a ? `付 ${cost - 1} 金` : no}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
      </div>
    );
  }
  return (
    <Modal open={!!kind} title={title} onClose={onClose} wide className="picker-modal">
      {sub && <p className="modal-sub">{sub}</p>}
      {body}
    </Modal>
  );
}

export function DraftPanel({ s, me, onHide, personas }: { s: GameState; me: PlayerId; onHide(): void; personas?: (Persona | null)[] }) {
  const act = useGame((st) => st.act);
  const legal = getLegalActions(s, me);
  const avail = s.draft.available;
  const idx = s.draft.pickIndex;
  const total = s.draft.pickOrder.length;
  const isLast = idx === total - 1;
  let seen: RoleId[] = [];
  try { seen = getView(s, me).draft.faceDownSeen; } catch { /* */ }
  const sorted = [...avail].sort((a, b) => roleInfo(a).order - roleInfo(b).order);
  const myCity = s.players[me].city;
  return (
    <Modal open title={`第 ${s.round} 轮 · 选择你的角色`} wide className="draft-modal">
      <div className="draft-info">
        <div className="draft-order">
          <span className="draft-k">选角顺序</span>
          {s.draft.pickOrder.map((pid, i) => (
            <span key={pid} className={`draft-chip${i < idx ? ' is-done' : ''}${i === idx ? ' is-now' : ''}`} title={i < idx ? '已暗选' : i === idx ? '正在选择' : '尚未选择'}>
              <Face id={pid} personas={personas} />
              <span>{pid === me ? '你' : s.players[pid].name}</span>
              {i < idx && <i>✓</i>}
            </span>
          ))}
        </div>
        <div className="draft-facts">
          <span>
            你是第 <b>{idx + 1}</b>/{total} 位
          </span>
          <span>{idx > 0 ? `已有 ${idx} 人暗选，他们拿走的角色不在下面` : '你最先选择，所有角色都在'}</span>
          {isLast && s.players.length === 6 && <span className="warn">剩余一张将面朝下移除</span>}
        </div>
      </div>
      <div className="draft-roles">
        {sorted.map((role) => {
          const a = legal.find((x) => x.type === 'pickRole' && x.role === role);
          const info = roleInfo(role);
          const suitCount = info.suit ? myCity.filter((c) => { try { const d = getBuildingDef(c.defId); return d.suit === info.suit; } catch { return false; } }).length : 0;
          return <RoleCard key={role} role={role} onClick={a ? () => act(a) : undefined} note={info.suit ? `你的城区有 ${suitCount} 座对应建筑` : undefined} />;
        })}
      </div>
      <div className="draft-removed">
        <div className="draft-removed-group">
          <span className="draft-k">面朝上移除</span>
          {s.draft.faceUpRemoved.length ? (
            s.draft.faceUpRemoved.map((r) => (
              <span key={r} className="removed-chip" title={roleInfo(r).text}>
                <span className="removed-badge">
                  <RoleBadge role={r} />
                </span>
                {roleInfo(r).order}·{roleInfo(r).name}
              </span>
            ))
          ) : (
            <span className="muted">无</span>
          )}
        </div>
        <div className="draft-removed-group">
          <span className="draft-k">面朝下移除</span>
          {seen.length ? (
            seen.map((r) => (
              <span key={r} className="removed-chip is-seen" title="潮汐天文台：你可以看到这张">
                <span className="removed-badge">
                  <RoleBadge role={r} />
                </span>
                {roleInfo(r).name}
              </span>
            ))
          ) : (
            <span className="removed-chip is-unknown">
              <span className="removed-back">?</span>1 张未知
            </span>
          )}
        </div>
        <button type="button" className="tbtn" onClick={onHide}>
          先看看桌面
        </button>
      </div>
    </Modal>
  );
}

