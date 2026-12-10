import { motion } from 'motion/react';
import type { GameState, PlayerId } from '../../engine/types';
import type { Persona } from '../../content/types';
import { NpcPortrait } from '../adapters/art';
import { scoreGame } from '../adapters/engine';
import { roleName } from '../events';
import { useGame } from '../store';
import { BuildingCard } from './Cards';
import { Modal } from './Modal';

interface Props {
  s: GameState;
  me: PlayerId | null;
  personas: (Persona | null)[];
  open: boolean;
  onClose(): void;
}

export function ScoreBoard({ s, me, personas, open, onClose }: Props) {
  const rematch = useGame((st) => st.rematch);
  const toMenu = useGame((st) => st.toMenu);
  let lines = [] as ReturnType<typeof scoreGame>;
  try {
    const ev = [...s.log].reverse().find((e) => e.type === 'gameOver');
    lines = ev && ev.type === 'gameOver' ? ev.scores : scoreGame(s);
  } catch {
    lines = [];
  }
  const sorted = [...lines].sort((a, b) => a.rank - b.rank);
  const winner = sorted[0];
  return (
    <Modal open={open} title="终局计分" onClose={onClose} wide className="score-modal">
      {winner && (
        <motion.div className="winner" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          {winner.player === me ? '你赢得了议会多数席位！' : `${s.players[winner.player].name} 赢得了议会多数席位`}
        </motion.div>
      )}
      <table className="score-table">
        <thead>
          <tr>
            <th>名次</th>
            <th>玩家</th>
            <th>建筑</th>
            <th>五色</th>
            <th>建满</th>
            <th>奇观</th>
            <th>总分</th>
            <th>末轮角色</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((l, i) => {
            const p = s.players[l.player];
            const persona = personas[l.player];
            return (
              <motion.tr
                key={l.player}
                className={`${l.player === me ? 'is-me' : ''}${l.rank === 1 ? ' is-winner' : ''}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * i }}
              >
                <td className="rank">{l.rank}</td>
                <td>
                  <div className="score-player">
                    <span className="score-portrait">{persona ? <NpcPortrait id={persona.portrait} /> : <span className="portrait-you">你</span>}</span>
                    <span>{l.player === me ? '你' : p.name}</span>
                  </div>
                  <div className="score-city">
                    {p.city.map((c) => (
                      <BuildingCard key={c.uid} card={c} size="mini" />
                    ))}
                  </div>
                </td>
                <td>{l.buildings}</td>
                <td>{l.fiveSuits ? `+${l.fiveSuits}` : '—'}</td>
                <td>{l.completion ? `+${l.completion}` : '—'}</td>
                <td>{l.marvels ? `+${l.marvels}` : '—'}</td>
                <td className="total">{l.total}</td>
                <td>{roleName(p.role)}</td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>
      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          查看桌面
        </button>
        <button type="button" className="btn" onClick={toMenu}>
          返回主菜单
        </button>
        <button type="button" className="btn btn-gold" onClick={rematch}>
          再来一局
        </button>
      </div>
    </Modal>
  );
}
