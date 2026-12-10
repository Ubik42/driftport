// 宣告 / 交换 / 征调 目标选择弹层。
import type { Action, GameState, PlayerId, RoleId } from '../../engine/types';
import { getBuildingDef, getLegalActions, getView } from '../adapters/engine';
import { buildingName } from '../events';
import { ROLE_ORDER } from '../labels';
import { useGame } from '../store';
import { BuildingCard, RoleCard, roleInfo } from './Cards';
import { Modal } from './Modal';

interface Props {
  s: GameState;
  me: PlayerId;
  kind: 'announce' | 'swap' | 'seize' | null;
  onClose(): void;
}

export function TargetPicker({ s, me, kind, onClose }: Props) {
  const act = useGame((st) => st.act);
  const legal = kind ? getLegalActions(s, me) : [];
  const run = (a: Action) => {
    act(a);
    onClose();
  };
  let title = '';
  let body = null;
  if (kind === 'announce') {
    const isMist = s.turn?.role === 'mistwalker';
    title = isMist ? '雾封哪个角色？（持有者本轮无能力、无颜色收入）' : '点名哪个角色？（持有者揭示时付你最多 3 金）';
    body = (
      <div className="picker-roles">
        {ROLE_ORDER.map((role: RoleId) => {
          const a = legal.find((x) => (x.type === 'announceSilence' || x.type === 'announceBroker') && x.target === role);
          const removed = s.draft.faceUpRemoved.includes(role);
          const mine = s.players[me].role === role;
          let note = '';
          if (mine) note = '你自己';
          else if (removed) note = '明面移除：无人持有';
          else if (role === s.silencedRole) note = '已被雾封';
          else if (!a) note = isMist ? '钟序须为 2–8' : '钟序须为 3–8';
          return <RoleCard key={role} role={role} size="small" muted={!a || removed} note={note || undefined} onClick={a ? () => run(a) : undefined} />;
        })}
      </div>
    );
  } else if (kind === 'swap') {
    title = '与谁交换 1 张随机手牌？';
    const opts = legal.filter((a): a is Extract<Action, { type: 'cartographerSwap' }> => a.type === 'cartographerSwap');
    body = (
      <div className="picker-list">
        {s.players
          .filter((p) => p.id !== me)
          .map((p) => {
            const a = opts.find((o) => o.target === p.id);
            return (
              <button key={p.id} type="button" className="picker-item" disabled={!a} onClick={() => a && run(a)} title={a ? undefined : '对方手牌为空'}>
                <b>{p.name}</b>
                <span className="muted">手牌 {p.hand.length} 张</span>
                {!a && <span className="btn-reason">手牌为空，不能选择</span>}
              </button>
            );
          })}
      </div>
    );
  } else if (kind === 'seize') {
    title = '征调哪座建筑？（支付 费用−1 金，移入弃牌堆）';
    const opts = legal.filter((a): a is Extract<Action, { type: 'wardenSeize' }> => a.type === 'wardenSeize');
    body = (
      <div className="picker-seize">
        {s.players
          .filter((p) => p.id !== me)
          .map((p) => {
            const mine = opts.filter((o) => o.target === p.id);
            const why =
              p.revealed && p.role === 'oracle'
                ? '风祭司持有者免疫征调'
                : p.city.length >= (s.config.targetCity ?? 7)
                  ? '城区已建满，不能征调'
                  : !mine.length
                    ? '没有可征调的建筑'
                    : '';
            return (
              <div key={p.id} className="seize-row">
                <div className="seize-name">
                  {p.name} {why && <span className="btn-reason">{why}</span>}
                </div>
                <div className="card-row">
                  {p.city.map((c) => {
                    const a = mine.find((o) => o.uid === c.uid);
                    let cost = 0;
                    let marvel: string | undefined;
                    try { const d = getBuildingDef(c.defId); cost = d.cost; marvel = d.marvel; } catch { /* */ }
                    const no = why || (marvel === 'storm_bastion' ? '风暴堡垒不能被征调' : cost > 3 ? '费用高于 3' : cost - 1 > s.players[me].gold ? `金币不足（需 ${cost - 1}）` : '不可征调');
                    return (
                      <div key={c.uid} className={`seize-card${a ? '' : ' is-muted'}`} title={a ? `支付 ${cost - 1} 金征调 ${buildingName(c.defId)}` : no}>
                        <BuildingCard card={c} size="city" onClick={a ? () => run(a) : undefined} />
                        {a && <div className="seize-cost">付 {cost - 1} 金</div>}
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
    <Modal open={!!kind} title={title} onClose={onClose} wide>
      {body}
    </Modal>
  );
}

export function DraftPanel({ s, me, onHide }: { s: GameState; me: PlayerId; onHide(): void }) {
  const act = useGame((st) => st.act);
  const legal = getLegalActions(s, me);
  const avail = s.draft.available;
  const earlier = s.draft.pickIndex;
  const isLast = s.draft.pickIndex === s.draft.pickOrder.length - 1;
  let seen: RoleId[] = [];
  try { seen = getView(s, me).draft.faceDownSeen; } catch { /* */ }
  return (
    <Modal open title={`选择你的角色 · 第 ${s.round} 轮`} wide className="draft-modal">
      <p className="muted">
        你是第 {earlier + 1}/{s.draft.pickOrder.length} 位选角。{earlier > 0 ? `在你之前已有 ${earlier} 人暗选。` : '你最先选择。'}
        {isLast && s.players.length === 6 ? '剩余一张将面朝下移除。' : ''} 悬停查看能力。
      </p>
      <div className="draft-roles">
        {avail.map((role) => {
          const a = legal.find((x) => x.type === 'pickRole' && x.role === role);
          return <RoleCard key={role} role={role} onClick={a ? () => act(a) : undefined} />;
        })}
      </div>
      <div className="draft-removed">
        <span className="muted">面朝上移除：</span>
        {s.draft.faceUpRemoved.length ? (
          s.draft.faceUpRemoved.map((r) => (
            <span key={r} className="role-chip" title={roleInfo(r).text}>
              {roleInfo(r).order}·{roleInfo(r).name}
            </span>
          ))
        ) : (
          <span className="muted">无</span>
        )}
        <span className="muted"> · 面朝下移除：</span>
        {seen.length ? (
          seen.map((r) => (
            <span key={r} className="role-chip is-fog" title="潮汐天文台：你可以看到这张">
              {roleInfo(r).name}
            </span>
          ))
        ) : (
          <span className="muted">1 张（未知）</span>
        )}
        <button type="button" className="btn btn-ghost" onClick={onHide}>
          先看看桌面
        </button>
      </div>
    </Modal>
  );
}
