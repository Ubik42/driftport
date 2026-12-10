import { useEffect, type CSSProperties } from 'react';
import type { GameState, PlayerId } from '../../engine/types';
import type { Persona } from '../../content/types';
import { getPending } from '../adapters/engine';
import { useGame, type Bubble } from '../store';
import { CityTile, roleInfo } from './Cards';
import { CardIconArt, CoinArt, NpcFace, RoleBadge } from './table/art';

/** 台词/思考气泡：固定在席位外侧，按 bubble.ms 自动淡出（CSS 动画），不遮挡席位信息。 */
export function SpeechBubble({ player, bubble, side = 'top' }: { player: PlayerId; bubble?: Bubble; side?: string }) {
  const dropBubble = useGame((s) => s.dropBubble);
  useEffect(() => {
    if (!bubble) return;
    const t = setTimeout(() => dropBubble(player, bubble.id), bubble.ms);
    return () => clearTimeout(t);
  }, [bubble, player, dropBubble]);
  if (!bubble) return null;
  return (
    <div key={bubble.id} className={`bubble bubble-${bubble.kind} bubble-${side}`} style={{ ['--ms' as string]: `${bubble.ms}ms` }} role="status">
      {bubble.kind === 'think' && <span className="bubble-tag">思考</span>}
      {bubble.text}
    </div>
  );
}

interface SeatProps {
  s: GameState;
  id: PlayerId;
  persona: Persona | null;
  showHiddenRole?: boolean;
  side?: 'left' | 'right' | 'top' | 'bottom';
  style?: CSSProperties;
  me?: PlayerId | null;
  bubbleAt?: string;
}

export function seatRoleState(s: GameState, id: PlayerId) {
  const p = s.players[id];
  const pend = getPending(s);
  const active = pend?.player === id;
  if (p.revealed && p.role) return { kind: 'revealed' as const, role: p.role, silenced: s.silencedRole === p.role };
  if (s.phase === 'draft') {
    const picked = s.draft.pickOrder.indexOf(id) < s.draft.pickIndex;
    return { kind: 'draft' as const, label: picked ? '已暗选' : active ? '选角中' : '待选' };
  }
  return { kind: 'hidden' as const, label: p.role ? '暗置' : '无' };
}

type Mood = 'neutral' | 'happy' | 'angry' | 'smug';

/** 根据最近的公开事件推断 NPC 表情：被针对时生气，获益时得意或高兴。 */
export function seatMood(s: GameState, id: PlayerId): Mood {
  const p = s.players[id];
  if (s.turn?.player === id && s.turn.silenced) return 'angry';
  const recent = s.log.slice(-8);
  for (let i = recent.length - 1; i >= 0; i--) {
    const e = recent[i];
    if (e.type === 'seized') {
      if (e.target === id) return 'angry';
      if (e.by === id) return 'smug';
    } else if (e.type === 'brokerPaid' && e.amount > 0) {
      if (e.from === id) return 'angry';
      if (e.to === id) return 'smug';
    } else if (e.type === 'cityComplete' && e.player === id) return 'happy';
    else if (e.type === 'built' && e.player === id) return 'happy';
    else if (e.type === 'gold' && e.player === id && e.amount >= 3) return 'happy';
  }
  return p.revealed && s.silencedRole === p.role ? 'angry' : 'neutral';
}

export function Seat({ s, id, persona, showHiddenRole, side = 'top', style, me, bubbleAt = 'below' }: SeatProps) {
  const p = s.players[id];
  const bubble = useGame((st) => st.bubbles[id]);
  const pend = getPending(s);
  const active = pend?.player === id && s.phase !== 'gameOver';
  const rs = seatRoleState(s, id);
  const target = s.config.targetCity ?? 7;
  const slots = Math.max(target, p.city.length);
  const hasKey = s.keyHolder === id;
  const isMe = me === id;
  const done = p.completedOrder != null;
  const roleTitle = rs.kind === 'revealed' ? `${roleInfo(rs.role).order}·${roleInfo(rs.role).name}${rs.silenced ? '（被雾封：无能力、无颜色收入）' : ''}\n${roleInfo(rs.role).text}` : '角色未揭示';
  return (
    <div
      className={`seat seat-${side}${active ? ' is-active' : ''}${done ? ' is-done' : ''}${bubble?.kind === 'say' ? ' is-speaking' : ''}`}
      data-anchor={`seat-${id}`}
      data-seat={id}
      style={{ ...style, ['--pc' as string]: persona?.color ?? 'var(--brass)' }}
    >
      {active && <div className="seat-ribbon">{s.phase === 'draft' ? '选角中' : '行动中'}</div>}
      <SpeechBubble player={id} bubble={bubble} side={bubbleAt} />
      <div className="seat-portrait">
        {persona ? <NpcFace id={persona.portrait} speaking={bubble?.kind === 'say'} mood={seatMood(s, id)} /> : <div className="portrait-you">你</div>}
      </div>
      <div className="seat-main">
        <div className="seat-namerow">
          <span className="seat-name">{isMe ? '你' : p.name}</span>
          {hasKey && <span className="seat-keymark" title="持有潮汐钥匙：下一轮第一个选角">钥</span>}
        </div>
        <div className="seat-title">{persona?.title ?? '行会会长'}</div>
        <div className="seat-stats">
          <span className="stat stat-gold" data-anchor={`gold-${id}`} title={`金币 ${p.gold}`}>
            <CoinArt size={26} />
            <b>{p.gold}</b>
          </span>
          <span className="stat stat-hand" data-anchor={`hand-${id}`} title={`手牌 ${p.hand.length} 张`}>
            <CardIconArt size={24} />
            <b>{p.hand.length}</b>
          </span>
        </div>
      </div>
      <div className={`seat-role seat-role-${rs.kind}`} title={roleTitle}>
        {rs.kind === 'revealed' ? (
          <>
            <div className={`seat-role-badge${rs.silenced ? ' is-fog' : ''}`}>
              <RoleBadge role={rs.role} silenced={rs.silenced} />
            </div>
            <span className="seat-role-name">
              {roleInfo(rs.role).order}·{roleInfo(rs.role).name}
            </span>
            {rs.silenced && <span className="seat-role-fog">雾封</span>}
          </>
        ) : showHiddenRole && p.role ? (
          <>
            <div className="seat-role-badge is-peek">
              <RoleBadge role={p.role} />
            </div>
            <span className="seat-role-name">{roleInfo(p.role).name}（暗）</span>
          </>
        ) : (
          <>
            <div className="seat-role-back">?</div>
            <span className="seat-role-name muted">{rs.label}</span>
          </>
        )}
      </div>
      <div className="seat-city" data-anchor={`city-${id}`} title={`城区 ${p.city.length}/${target}`}>
        {Array.from({ length: slots }).map((_, i) => {
          const c = p.city[i];
          return c ? <CityTile key={c.uid} card={c} /> : <div key={`e${i}`} className="ctile-empty" />;
        })}
        <span className={`seat-citycount${done ? ' is-done' : ''}`}>
          {done ? `建满#${p.completedOrder}` : `${p.city.length}/${target}`}
        </span>
      </div>
    </div>
  );
}
