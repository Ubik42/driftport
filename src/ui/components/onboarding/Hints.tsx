// 情境提示：第一次选角、第一次轮到自己、第一次可以建造、第一次被雾封时弹出一次性小提示。
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { RolePortrait } from '../../../art';
import type { RoleId } from '../../../engine/types';
import { getLegalActions } from '../../adapters/engine';
import { usePrefs, type HintId } from '../../prefs';
import { useGame } from '../../store';
import '../../styles/onboarding.css';

const HINTS: Record<HintId, { title: string; body: string; role?: RoleId; tone?: 'fog' }> = {
  draft: {
    title: '轮到你暗选角色',
    body: '角色决定你本轮的能力和出场顺序（钟序）。留意剩余张数：前面的人从更多张里挑过，少掉的那几张就是线索。',
    role: 'harbormaster',
  },
  myTurn: {
    title: '你的回合开始了',
    body: '先做基础行动：拿 2 金（G）或抽牌（D）。之后可以建造、发动角色能力，最后结束回合（E）。',
    role: 'engineer',
  },
  canBuild: {
    title: '现在可以建造',
    body: '点亮的手牌付得起、能建。费用就是分数；城区集齐五种颜色，终局再加 3 分。',
    role: 'scholar',
  },
  fogged: {
    title: '你被雾封了',
    body: '雾行者猜中了你的角色。本回合照常拿金、抽牌、建造，但没有角色能力，也拿不到颜色收入。',
    role: 'mistwalker',
    tone: 'fog',
  },
};

const PRIORITY: HintId[] = ['fogged', 'canBuild', 'myTurn', 'draft'];

export function Hints() {
  const game = useGame((s) => s.game);
  const humanId = useGame((s) => s.humanId);
  const screen = useGame((s) => s.screen);
  const tourDone = usePrefs((s) => s.tourDone);
  const seen = usePrefs((s) => s.seenHints);
  const markHint = usePrefs((s) => s.markHint);
  const [shown, setShown] = useState<HintId | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (shown || screen !== 'game' || !game || humanId == null || !tourDone || game.phase === 'gameOver') return;
    const due: HintId[] = [];
    if (game.phase === 'draft') {
      const pickIdx = game.draft.pickIndex;
      if (game.draft.pickOrder[pickIdx] === humanId) due.push('draft');
    } else if (game.turn && game.turn.player === humanId) {
      if (game.turn.silenced) due.push('fogged');
      due.push('myTurn');
      if (game.turn.step === 'main') {
        try {
          if (getLegalActions(game, humanId).some((a) => a.type === 'build')) due.push('canBuild');
        } catch {
          /* 引擎异常时不提示 */
        }
      }
    }
    const id = PRIORITY.find((h) => due.includes(h) && !seen[h]);
    if (!id) return;
    setShown(id);
    markHint(id);
  }, [game, humanId, screen, tourDone, seen, shown, markHint]);

  useEffect(() => {
    if (!shown) return;
    timer.current = window.setTimeout(() => setShown(null), 16000);
    return () => window.clearTimeout(timer.current);
  }, [shown]);

  useEffect(() => {
    if (screen !== 'game') setShown(null);
  }, [screen]);

  // 触发条件失效时（终局、不再轮到自己）立即收起，避免提示残留在别的画面上
  useEffect(() => {
    if (!shown || !game) return;
    const mine =
      shown === 'draft'
        ? game.phase === 'draft' && game.draft.pickOrder[game.draft.pickIndex] === humanId
        : game.phase === 'action' && game.turn?.player === humanId;
    if (game.phase === 'gameOver' || !mine) setShown(null);
  }, [game, humanId, shown]);

  const h = shown ? HINTS[shown] : null;
  return (
    <div className="dp-hints" aria-live="polite">
      <AnimatePresence>
        {h && (
          <motion.div
            key={shown}
            className={`dp-hint${h.tone === 'fog' ? ' is-fog' : ''}`}
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
            role="status"
          >
            {h.role && (
              <span className="dp-hint-art">
                <RolePortrait role={h.role} size="100%" silenced={h.tone === 'fog'} />
              </span>
            )}
            <span className="dp-hint-text">
              <b>{h.title}</b>
              <span>{h.body}</span>
            </span>
            <button type="button" className="dp-btn dp-btn-ghost dp-hint-ok" onClick={() => setShown(null)}>
              知道了
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
