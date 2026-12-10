// 人物卡：肖像 + 名字 + 称号 + bio + 6 维性格条。用于议会召集面板。
import { motion } from 'motion/react';
import type { CSSProperties } from 'react';
import type { Persona, PersonaTraits } from '../../../content/types';
import { NpcPortrait } from '../../../art';

export const TRAIT_LABEL: [keyof PersonaTraits, string][] = [
  ['aggression', '攻势'],
  ['greed', '贪财'],
  ['risk', '冒险'],
  ['bluff', '诈术'],
  ['grudge', '记仇'],
  ['chattiness', '健谈'],
];

export function TraitBars({ traits, compact }: { traits: PersonaTraits; compact?: boolean }) {
  return (
    <div className={`dp-traits${compact ? ' is-compact' : ''}`}>
      {TRAIT_LABEL.map(([k, label]) => (
        <div key={k} className="dp-trait" title={`${label} ${Math.round(traits[k] * 100)}`}>
          <span className="dp-trait-label">{label}</span>
          <span className="dp-trait-track">
            <span className="dp-trait-fill" style={{ width: `${Math.round(traits[k] * 100)}%` }} />
          </span>
        </div>
      ))}
    </div>
  );
}

interface Props {
  persona: Persona;
  seat: number | null;
  onClick(): void;
  disabled?: boolean;
}

export function PersonaCard({ persona, seat, onClick, disabled }: Props) {
  const on = seat != null;
  const [title, epithet] = persona.title.split(' · ');
  return (
    <motion.button
      type="button"
      layout
      className={`dp-persona${on ? ' is-on' : ''}`}
      style={{ '--pc': persona.color } as CSSProperties}
      onClick={onClick}
      disabled={disabled && !on}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      aria-pressed={on}
    >
      <span className="dp-persona-head">
        <span className="dp-persona-portrait">
          <NpcPortrait id={persona.portrait} size="100%" mood={on ? 'happy' : 'neutral'} />
        </span>
        <span className="dp-persona-names">
          <span className="dp-persona-name">{persona.name}</span>
          <span className="dp-persona-title">{title}</span>
          {epithet && <span className="dp-persona-epithet">「{epithet}」</span>}
        </span>
        {on && <span className="dp-persona-seat">第 {seat! + 1} 席</span>}
      </span>
      <span className="dp-persona-bio">{persona.bio}</span>
      <TraitBars traits={persona.traits} compact />
    </motion.button>
  );
}
