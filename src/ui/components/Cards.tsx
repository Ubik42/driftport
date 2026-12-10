import { motion } from 'motion/react';
import type { DragEvent } from 'react';
import type { Card, RoleId } from '../../engine/types';
import { BuildingArt, RolePortrait } from '../adapters/art';
import { getBuildingDef, ROLE_BY_ID } from '../adapters/engine';
import { ROLE_FALLBACK, SUIT_COLOR, SUIT_LABEL } from '../labels';

function defOf(defId: string) {
  try { return getBuildingDef(defId); } catch { return null; }
}

interface BuildingCardProps {
  card: Card;
  size?: 'hand' | 'city' | 'mini';
  selected?: boolean;
  playable?: boolean;
  disabledReason?: string;
  fresh?: boolean;
  costOverride?: number;
  onClick?: () => void;
  draggable?: boolean;
}

export function BuildingCard({ card, size = 'hand', selected, playable, disabledReason, fresh, costOverride, onClick, draggable }: BuildingCardProps) {
  const d = defOf(card.defId);
  const suit = d?.suit ?? 'trade';
  const color = SUIT_COLOR[suit];
  const cost = d?.cost ?? 0;
  const title = d
    ? `${d.name}（${SUIT_LABEL[suit]}，费用 ${cost}）${d.text ? `\n${d.text}` : ''}${disabledReason ? `\n不可建造：${disabledReason}` : ''}`
    : card.defId;
  const onDragStart = (e: DragEvent) => {
    e.dataTransfer.setData('text/driftport-card', String(card.uid));
    e.dataTransfer.effectAllowed = 'move';
  };
  if (size === 'mini') {
    return (
      <motion.div
        className="mini-card"
        style={{ ['--suit' as string]: color }}
        title={title}
        initial={fresh ? { scale: 0.2, opacity: 0, y: -30 } : false}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        <span className="mini-cost">{cost}</span>
        <span className="mini-name">{d?.name ?? card.defId}</span>
      </motion.div>
    );
  }
  const node = (
    <motion.div
      layout
      className={`bcard bcard-${size}${selected ? ' is-selected' : ''}${playable ? ' is-playable' : ''}${onClick ? ' is-clickable' : ''}${d?.marvel ? ' is-marvel' : ''}`}
      style={{ ['--suit' as string]: color }}
      title={title}
      onClick={onClick}
      initial={fresh ? { scale: 0.3, opacity: 0, y: -60 } : false}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      whileHover={onClick ? { y: -6 } : undefined}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
    >
      <div className="bcard-art">
        <BuildingArt defId={card.defId} />
      </div>
      <div className="bcard-cost">
        {costOverride != null && costOverride !== cost ? (
          <>
            <s>{cost}</s>
            {costOverride}
          </>
        ) : (
          cost
        )}
      </div>
      <div className="bcard-body">
        <div className="bcard-name">{d?.name ?? card.defId}</div>
        <div className="bcard-suit">{SUIT_LABEL[suit]}</div>
        {d?.text && size === 'hand' && <div className="bcard-text">{d.text}</div>}
      </div>
    </motion.div>
  );
  if (!draggable) return node;
  return (
    <div className="drag-wrap" draggable onDragStart={onDragStart}>
      {node}
    </div>
  );
}

export function roleInfo(role: RoleId) {
  const r = ROLE_BY_ID[role];
  return { name: r?.name ?? ROLE_FALLBACK[role].name, order: r?.order ?? ROLE_FALLBACK[role].order, text: r?.text ?? ROLE_FALLBACK[role].text, suit: r?.suit };
}

interface RoleCardProps {
  role: RoleId;
  size?: 'large' | 'small';
  muted?: boolean;
  note?: string;
  onClick?: () => void;
}

export function RoleCard({ role, size = 'large', muted, note, onClick }: RoleCardProps) {
  const info = roleInfo(role);
  const color = info.suit ? SUIT_COLOR[info.suit] : 'var(--gold)';
  return (
    <motion.button
      type="button"
      className={`rcard rcard-${size}${muted ? ' is-muted' : ''}`}
      style={{ ['--suit' as string]: color }}
      onClick={onClick}
      disabled={!onClick}
      aria-label={`${info.order} ${info.name}：${info.text}`}
      whileHover={onClick ? { y: -8, scale: 1.03 } : undefined}
      whileTap={onClick ? { scale: 0.97 } : undefined}
    >
      <div className="rcard-art">
        <RolePortrait role={role} />
      </div>
      <div className="rcard-order">{info.order}</div>
      <div className="rcard-name">{info.name}</div>
      {size === 'large' && <div className="rcard-text">{info.text}</div>}
      {note && <div className="rcard-note">{note}</div>}
      {size === 'small' && <div className="rcard-tip">{info.text}</div>}
    </motion.button>
  );
}
