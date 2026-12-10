import { motion } from 'motion/react';
import type { GameState, PlayerId } from '../../engine/types';
import { RolePortrait } from '../adapters/art';
import { buildingName, roleName } from '../events';
import { stepHint } from '../humanControls';
import { ROLE_ORDER } from '../labels';
import { roleInfo, BuildingCard } from './Cards';
import { IconDeck, IconKey } from './Icons';

export function CenterBoard({ s, me }: { s: GameState; me: PlayerId | null }) {
  const R = 116;
  const holderOf = (role: string) => s.players.find((p) => p.revealed && p.role === role);
  const myRole = me != null ? s.players[me].role : null;
  const discardTop = s.discard[s.discard.length - 1] ?? null;
  return (
    <div className="center-board">
      <div className="clock" data-anchor="bank">
        <div className="clock-ring" />
        {ROLE_ORDER.map((role, i) => {
          const ang = (i / 8) * Math.PI * 2 - Math.PI / 2;
          const x = Math.cos(ang) * R;
          const y = Math.sin(ang) * R;
          const info = roleInfo(role);
          const removed = s.draft.faceUpRemoved.includes(role);
          const current = s.phase === 'action' && s.callIndex === info.order;
          const passed = s.phase !== 'draft' && s.callIndex > info.order;
          const holder = holderOf(role);
          const fog = s.silencedRole === role;
          const brokered = s.brokerTarget === role;
          const mine = myRole === role;
          const tip = `${info.order}·${info.name}\n${info.text}${removed ? '\n本轮明面移除' : ''}${fog ? '\n已被雾封' : ''}${brokered ? '\n已被掮客点名' : ''}`;
          return (
            <motion.div
              key={role}
              data-role-slot={role}
              className={`clock-slot${removed ? ' is-removed' : ''}${current ? ' is-current' : ''}${passed ? ' is-passed' : ''}${fog ? ' is-fog' : ''}${mine ? ' is-mine' : ''}`}
              style={{ left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` }}
              title={tip}
              animate={current ? { scale: 1.12 } : { scale: 1 }}
            >
              <div className="slot-art">
                <RolePortrait role={role} silenced={fog} />
              </div>
              <div className="slot-order">{info.order}</div>
              <div className="slot-name">{info.name}</div>
              {holder && <div className="slot-holder">{holder.id === me ? '你' : holder.name}</div>}
              {brokered && <div className="slot-mark mark-broker" title="掮客点名">¥</div>}
              {fog && <div className="slot-fog" />}
            </motion.div>
          );
        })}
        <div className="clock-center">
          <div className="round-no">第 {s.round} 轮</div>
          <div className="phase-name">{s.phase === 'draft' ? '选角阶段' : s.phase === 'action' ? '行动阶段' : '终局'}</div>
          <div className="step-hint">{stepHint(s, me)}</div>
          {myRole && <div className="my-role">你的角色：{roleName(myRole)}</div>}
        </div>
      </div>
      <div className="board-side">
        <div className="pile" title="牌堆剩余">
          <div className="pile-back">
            <IconDeck />
          </div>
          <div className="pile-label">牌堆 {s.deck.length}</div>
        </div>
        <div className="pile" title={discardTop ? `弃牌堆顶：${buildingName(discardTop.defId)}` : '弃牌堆为空'}>
          {discardTop ? <BuildingCard card={discardTop} size="mini" /> : <div className="pile-empty">空</div>}
          <div className="pile-label">弃牌 {s.discard.length}</div>
        </div>
        <div className="pile key-holder" title="潮汐钥匙持有者在下一轮第一个选角">
          <div className="key-big">
            <IconKey />
          </div>
          <div className="pile-label">钥匙：{s.keyHolder === me ? '你' : s.players[s.keyHolder]?.name}</div>
        </div>
      </div>
    </div>
  );
}
