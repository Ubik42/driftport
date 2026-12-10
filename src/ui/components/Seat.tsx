import { motion } from 'motion/react';
import { useEffect } from 'react';
import type { GameState, PlayerId } from '../../engine/types';
import type { Persona } from '../../content/types';
import { NpcPortrait } from '../adapters/art';
import { getPending } from '../adapters/engine';
import { roleName } from '../events';
import { useGame, type Bubble } from '../store';
import { BuildingCard } from './Cards';
import { IconCards, IconCoin, IconKey } from './Icons';

export function SpeechBubble({ player, bubble }: { player: PlayerId; bubble?: Bubble }) {
  const dropBubble = useGame((s) => s.dropBubble);
  useEffect(() => {
    if (!bubble) return;
    const t = setTimeout(() => dropBubble(player, bubble.id), bubble.ms);
    return () => clearTimeout(t);
  }, [bubble, player, dropBubble]);
  // 不用 exit 动画：后台标签页暂停 rAF 时，退出中的气泡会堆积。
  if (!bubble) return null;
  return (
    <motion.div
      key={bubble.id}
      className={`bubble bubble-${bubble.kind}`}
      initial={{ opacity: 0, y: 8, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
    >
      {bubble.kind === 'think' && <span className="bubble-tag">思考</span>}
      {bubble.text}
    </motion.div>
  );
}

interface SeatProps {
  s: GameState;
  id: PlayerId;
  persona: Persona | null;
  showHiddenRole?: boolean;
  compact?: boolean;
}

export function Seat({ s, id, persona, showHiddenRole }: SeatProps) {
  const p = s.players[id];
  const bubble = useGame((st) => st.bubbles[id]);
  const fresh = useGame((st) => st.freshUids);
  const pend = getPending(s);
  const active = pend?.player === id;
  const revealed = p.revealed ? p.role : null;
  const silenced = revealed && s.silencedRole === revealed;
  const picked = s.phase === 'draft' && s.draft.pickOrder.indexOf(id) < s.draft.pickIndex;
  return (
    <div className={`seat${active ? ' is-active' : ''}`} data-seat={id} style={{ ['--pc' as string]: persona?.color ?? 'var(--teal)' }}>
      <SpeechBubble player={id} bubble={bubble} />
      <div className="seat-head">
        <div className="seat-portrait">
          {persona ? <NpcPortrait id={persona.portrait} /> : <div className="portrait-you">你</div>}
        </div>
        <div className="seat-id">
          <div className="seat-name">
            {p.name}
            {s.keyHolder === id && (
              <span className="key-badge" title="潮汐钥匙：下一轮第一个选角">
                <IconKey />
              </span>
            )}
          </div>
          <div className="seat-title">{persona?.title ?? '行会会长'}</div>
        </div>
        <div className="seat-stats">
          <span title="金币">
            <IconCoin /> {p.gold}
          </span>
          <span title="手牌数">
            <IconCards /> {p.hand.length}
          </span>
        </div>
      </div>
      <div className="seat-role">
        {revealed ? (
          <span className={`role-chip${silenced ? ' is-fog' : ''}`} title={silenced ? '被雾封：无能力、无颜色收入' : undefined}>
            {roleName(revealed)}
            {silenced && ' · 雾封'}
          </span>
        ) : showHiddenRole && p.role ? (
          <span className="role-chip is-hidden">{roleName(p.role)}（未揭示）</span>
        ) : s.phase === 'draft' ? (
          <span className="role-chip is-hidden">{picked ? '已暗选' : active ? '选角中…' : '待选角'}</span>
        ) : (
          <span className="role-chip is-hidden">{p.role ? '暗置角色' : '无角色'}</span>
        )}
        {p.completedOrder != null && <span className="done-chip">建满 #{p.completedOrder}</span>}
        <span className="seat-citycount">{p.city.length}/{s.config.targetCity ?? 7}</span>
      </div>
      <div className="seat-city">
        {p.city.map((c) => (
          <BuildingCard key={c.uid} card={c} size="mini" fresh={fresh.includes(c.uid)} />
        ))}
        {!p.city.length && <span className="muted small">尚无建筑</span>}
      </div>
    </div>
  );
}
