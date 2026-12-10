// 桌面中央：黄铜星盘钟序盘（8 个角色徽章 + 指针 + 中枢），以及银行、牌堆、弃牌堆、潮汐钥匙等桌上实物。
import { motion } from 'motion/react';
import type { CSSProperties } from 'react';
import type { Persona } from '../../content/types';
import type { GameState, PlayerId, RoleId } from '../../engine/types';
import { getPending } from '../adapters/engine';
import { buildingName } from '../events';
import { ROLE_ORDER } from '../labels';
import { BuildingCard, roleInfo } from './Cards';
import { BankArt, DeckArt, DIAL_HAS_POINTER, DialArt, KeyArt, NpcFace, RoleBadge } from './table/art';
import type { Pt } from './table/layout';

/** 槽位在钟序盘上的相对位置（0–1）。钟序 1 在 12 点方向，顺时针。 */
function slotPos(i: number): { x: number; y: number } {
  const a = ((i / 8) * 360 - 90) * (Math.PI / 180);
  return { x: 0.5 + Math.cos(a) * 0.34, y: 0.5 + Math.sin(a) * 0.34 };
}

interface DialProps {
  size: number;
  s: GameState;
  me: PlayerId | null;
  personas: (Persona | null)[];
  style?: CSSProperties;
}

export function CenterBoard({ s, me, personas, style, size }: DialProps) {
  const myRole = me != null ? s.players[me].role : null;
  const pend = getPending(s);
  const current = s.phase === 'action' ? s.callIndex : 0;
  const pointerDeg = current ? (current - 1) * 45 : -22.5;
  const holderOf = (role: RoleId) => s.players.find((p) => p.revealed && p.role === role);
  const curRole = current ? ROLE_ORDER[current - 1] : null;
  const hub =
    s.phase === 'draft'
      ? { big: '选角', sub: `${Math.min(s.draft.pickIndex + 1, s.draft.pickOrder.length)} / ${s.draft.pickOrder.length}` }
      : s.phase === 'action' && curRole
        ? { big: `呼叫 ${current}`, sub: roleInfo(curRole).name }
        : { big: '终局', sub: '计分' };
  return (
    <div className={`dial phase-${s.phase}`} style={style} data-anchor="dial">
      <DialArt className="dial-art" current={current || undefined} size={size} />
      {current > 0 && !DIAL_HAS_POINTER && (
        <motion.div className="dial-pointer" initial={false} animate={{ rotate: pointerDeg }} transition={{ type: 'spring', stiffness: 70, damping: 14 }}>
          <svg viewBox="0 0 20 200" preserveAspectRatio="none">
            <defs>
              <linearGradient id="dp-needle" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#8c6a29" />
                <stop offset="0.5" stopColor="#f6dc98" />
                <stop offset="1" stopColor="#8c6a29" />
              </linearGradient>
            </defs>
            <path d="M10 6 L16 60 L12 100 L8 100 L4 60 Z" fill="url(#dp-needle)" stroke="#5e4214" strokeWidth="0.8" />
            <circle cx="10" cy="40" r="3" fill="#0e1530" stroke="#f2d28a" strokeWidth="1" />
          </svg>
        </motion.div>
      )}
      <div className="dial-hub">
        <div className="hub-round">第 {s.round} 轮</div>
        <div className="hub-big">{hub.big}</div>
        <div className="hub-sub">{hub.sub}</div>
      </div>
      {ROLE_ORDER.map((role, i) => {
        const info = roleInfo(role);
        const pos = slotPos(i);
        const removed = s.draft.faceUpRemoved.includes(role);
        const isCur = s.phase === 'action' && s.callIndex === info.order;
        const passed = s.phase === 'gameOver' || (s.phase === 'action' && s.callIndex > info.order);
        const holder = holderOf(role);
        const fog = s.silencedRole === role;
        const brokered = s.brokerTarget === role;
        const mine = myRole === role;
        const nobody = passed && !holder && !removed;
        const tip = [
          `${info.order}·${info.name}`,
          info.text,
          removed && '本轮面朝上移除：无人持有',
          fog && '已被雾封：持有者无能力、无颜色收入',
          brokered && '已被掮客点名：持有者揭示时付掮客最多 4 金',
          holder && `持有者：${holder.id === me ? '你' : holder.name}`,
          nobody && '本轮无人持有',
          mine && !holder && '你暗持此角色',
        ]
          .filter(Boolean)
          .join('\n');
        return (
          <div
            key={role}
            data-anchor={`clock-${role}`}
            data-role-slot={role}
            className={`dslot${removed ? ' is-removed' : ''}${isCur ? ' is-current' : ''}${passed ? ' is-passed' : ''}${fog ? ' is-fog' : ''}${brokered ? ' is-broker' : ''}${mine ? ' is-mine' : ''}${holder ? ' is-held' : ''}${nobody ? ' is-empty' : ''}`}
            style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%` }}
            title={tip}
          >
            {isCur && <div className="dslot-halo" />}
            <div className="dslot-badge">
              <RoleBadge role={role} />
            </div>
            <div className="dslot-order">{info.order}</div>
            <div className="dslot-name">{info.name}</div>
            {removed && <div className="dslot-removed">移除</div>}
            {(fog || brokered) && <div className={`dslot-state${fog ? ' is-fog' : ' is-broker'}`}>{fog ? '雾封' : '点名'}</div>}
            {holder && (
              <div className="dslot-holder" title={holder.id === me ? '你' : holder.name}>
                {personas[holder.id] ? <NpcFace id={personas[holder.id]!.portrait} /> : <span className="portrait-you">你</span>}
              </div>
            )}
            {mine && !holder && <div className="dslot-mine">你</div>}
            {nobody && <div className="dslot-nobody">空</div>}
          </div>
        );
      })}
      {pend && s.phase === 'draft' && <div className="dial-draftnote">暗选进行中</div>}
    </div>
  );
}

interface ObjectsProps {
  s: GameState;
  me: PlayerId | null;
  bank: Pt;
  deck: Pt;
  discard: Pt;
  keyPos: Pt;
}

/** 桌上实物：银行金币堆、牌堆、弃牌堆、潮汐钥匙。位置由布局几何给出（设计坐标）。 */
export function TableObjects({ s, me, bank, deck, discard, keyPos: key }: ObjectsProps) {
  const top = s.discard[s.discard.length - 1] ?? null;
  const holder = s.keyHolder === me ? '你' : s.players[s.keyHolder]?.name;
  return (
    <>
      <div className="tobj tobj-bank" data-anchor="bank" style={{ left: bank.x, top: bank.y }} title="银行：金币无限">
        <BankArt />
        <span className="tobj-label">银行</span>
      </div>
      <div className="tobj tobj-deck" data-anchor="deck" style={{ left: deck.x, top: deck.y }} title={`牌堆剩余 ${s.deck.length} 张`}>
        <DeckArt count={s.deck.length} />
        <span className="tobj-count">{s.deck.length}</span>
        <span className="tobj-label">牌堆</span>
      </div>
      <div className="tobj tobj-discard" data-anchor="discard" style={{ left: discard.x, top: discard.y }} title={top ? `弃牌堆 ${s.discard.length} 张，顶牌：${buildingName(top.defId)}` : '弃牌堆为空'}>
        {top ? (
          <div className="discard-top">
            <BuildingCard card={top} size="city" />
          </div>
        ) : (
          <div className="discard-empty">弃牌</div>
        )}
        <span className="tobj-count">{s.discard.length}</span>
        <span className="tobj-label">弃牌堆</span>
      </div>
      <motion.div
        className="tobj tobj-key"
        data-anchor="key"
        initial={false}
        animate={{ left: key.x, top: key.y }}
        transition={{ type: 'spring', stiffness: 90, damping: 16 }}
        title={`潮汐钥匙：${holder} 持有，下一轮第一个选角`}
      >
        <KeyArt />
      </motion.div>
    </>
  );
}
