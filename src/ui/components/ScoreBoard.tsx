// 终局计分入口：保持 GameScreen 使用的接口不变，内部渲染全屏计分仪式与回顾。
import { AnimatePresence } from 'motion/react';
import type { GameState, PlayerId } from '../../engine/types';
import type { Persona } from '../../content/types';
import { Endgame } from './endgame/Endgame';

interface Props {
  s: GameState;
  me: PlayerId | null;
  personas: (Persona | null)[];
  open: boolean;
  onClose(): void;
}

export function ScoreBoard({ s, me, personas, open, onClose }: Props) {
  return <AnimatePresence>{open && s.phase === 'gameOver' && <Endgame key="end" s={s} me={me} personas={personas} onClose={onClose} />}</AnimatePresence>;
}
