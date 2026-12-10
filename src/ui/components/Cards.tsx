import type { DragEvent } from 'react';
import type { Card, RoleId } from '../../engine/types';
import { getBuildingDef, ROLE_BY_ID } from '../adapters/engine';
import { ROLE_FALLBACK, SUIT_COLOR, SUIT_LABEL } from '../labels';
import { BuildingPicture, CardFrameArt, RoleBadge, RoleCardArt } from './table/art';

function defOf(defId: string) {
  try { return getBuildingDef(defId); } catch { return null; }
}

const CARD_W = { hand: 118, city: 72, keep: 176 } as const;

interface BuildingCardProps {
  card: Card;
  size?: 'hand' | 'city' | 'mini' | 'keep';
  selected?: boolean;
  playable?: boolean;
  disabledReason?: string;
  /** 兼容旧调用；入场动画统一由 FxLayer 负责。 */
  fresh?: boolean;
  costOverride?: number;
  onClick?: () => void;
  draggable?: boolean;
  /** 额外提示（显示在卡下方的标签）。 */
  tag?: string;
}

export function buildingTitle(card: Card, reason?: string) {
  const d = defOf(card.defId);
  if (!d) return card.defId;
  return `${d.name}（${SUIT_LABEL[d.suit]}，费用 ${d.cost}）${d.text ? `\n${d.text}` : ''}${reason ? `\n不可建造：${reason}` : ''}`;
}

/** 城区小建筑块：席位与计分板使用。 */
export function CityTile({ card, big }: { card: Card; big?: boolean }) {
  const d = defOf(card.defId);
  const suit = d?.suit ?? 'trade';
  return (
    <div data-uid={card.uid} className={`ctile${big ? ' ctile-big' : ''}${d?.marvel ? ' is-marvel' : ''}`} style={{ ['--suit' as string]: SUIT_COLOR[suit] }} title={buildingTitle(card)}>
      <div className="ctile-art">
        <BuildingPicture defId={card.defId} size={64} />
      </div>
      <span className="ctile-cost">{d?.cost ?? '?'}</span>
      {big && <span className="ctile-name">{d?.name ?? card.defId}</span>}
    </div>
  );
}

export function BuildingCard({ card, size = 'hand', selected, playable, disabledReason, costOverride, onClick, draggable, tag }: BuildingCardProps) {
  if (size === 'mini') return <CityTile card={card} />;
  const d = defOf(card.defId);
  const suit = d?.suit ?? 'trade';
  const cost = d?.cost ?? 0;
  const onDragStart = (e: DragEvent) => {
    e.dataTransfer.setData('text/driftport-card', String(card.uid));
    e.dataTransfer.effectAllowed = 'move';
  };
  const discounted = costOverride != null && costOverride !== cost;
  return (
    <div
      data-uid={card.uid}
      className={`bcard bcard-${size}${selected ? ' is-selected' : ''}${playable ? ' is-playable' : ''}${onClick ? ' is-clickable' : ''}${disabledReason ? ' is-blocked' : ''}${d?.marvel ? ' is-marvel' : ''}`}
      style={{ ['--suit' as string]: SUIT_COLOR[suit] }}
      title={buildingTitle(card, disabledReason)}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => (e.key === 'Enter' || e.key === ' ') && onClick() : undefined}
      draggable={draggable}
      onDragStart={draggable ? onDragStart : undefined}
    >
      <CardFrameArt suit={suit} cost={cost} name={d?.name ?? card.defId} width={CARD_W[size]} text={size !== 'city' ? d?.text : undefined}>
        <BuildingPicture defId={card.defId} size={CARD_W[size]} />
      </CardFrameArt>
      {discounted && <span className="bcard-discount" title={`本回合实付 ${costOverride} 金`}>实付 {costOverride}</span>}
      {tag && <span className="bcard-tag">{tag}</span>}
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
  silenced?: boolean;
}

/** 角色卡：large 用于选角（大卡 + 能力全文），small 用于宣告目标。 */
export function RoleCard({ role, size = 'large', muted, note, onClick, silenced }: RoleCardProps) {
  const info = roleInfo(role);
  const color = info.suit ? SUIT_COLOR[info.suit] : 'var(--brass)';
  return (
    <button
      type="button"
      className={`rcard rcard-${size}${muted ? ' is-muted' : ''}${onClick ? ' is-pickable' : ''}`}
      style={{ ['--suit' as string]: color }}
      onClick={onClick}
      disabled={!onClick}
      aria-label={`${info.order} ${info.name}：${info.text}${note ? `（${note}）` : ''}`}
      title={note ? `${info.text}\n${note}` : info.text}
    >
      <div className="rcard-art">{size === 'large' ? <RoleCardArt role={role} silenced={silenced} /> : <RoleBadge role={role} silenced={silenced} />}</div>
      {size === 'small' && <div className="rcard-order">{info.order}</div>}
      {size === 'small' && <div className="rcard-name">{info.name}</div>}
      {info.suit && <div className="rcard-suit">{SUIT_LABEL[info.suit]}收入</div>}
      {size === 'large' && <div className="rcard-text">{info.text}</div>}
      {note && <div className="rcard-note">{note}</div>}
    </button>
  );
}
