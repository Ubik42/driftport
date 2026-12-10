// 事件驱动的覆盖层动画：金币飞入、建造、角色翻开、雾封、征调。
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useLayoutEffect, useState } from 'react';
import { RolePortrait } from '../adapters/art';
import { buildingName } from '../events';
import { useGame, type Fx } from '../store';
import { roleInfo } from './Cards';

function centerOf(sel: string): { x: number; y: number } | null {
  const el = document.querySelector(sel);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function FxItem({ fx, speed }: { fx: Fx; speed: number }) {
  const dropFx = useGame((s) => s.dropFx);
  const [pos, setPos] = useState<{ from: { x: number; y: number }; to: { x: number; y: number } } | null>(null);
  const dur = Math.max(0.35, 1.1 / speed);

  useLayoutEffect(() => {
    let from: { x: number; y: number } | null = null;
    let to: { x: number; y: number } | null = null;
    const bank = centerOf('[data-anchor="bank"]') ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    if (fx.kind === 'coin') {
      to = centerOf(`[data-seat="${fx.player}"]`);
      from = fx.from != null ? centerOf(`[data-seat="${fx.from}"]`) : bank;
    } else if (fx.kind === 'build' || fx.kind === 'seize') {
      to = centerOf(`[data-seat="${fx.player}"]`);
      from = to;
    } else if (fx.kind === 'reveal') {
      from = to = bank;
    } else if (fx.kind === 'fog') {
      from = to = centerOf(`[data-role-slot="${fx.role}"]`) ?? bank;
    }
    if (from && to) setPos({ from, to });
    else dropFx(fx.id);
  }, [fx, dropFx]);

  useEffect(() => {
    const t = setTimeout(() => dropFx(fx.id), dur * 1000 + 400);
    return () => clearTimeout(t);
  }, [fx.id, dur, dropFx]);

  if (!pos) return null;
  const { from, to } = pos;
  switch (fx.kind) {
    case 'coin':
      return (
        <>
          {Array.from({ length: Math.min(fx.amount, 4) }).map((_, i) => (
            <motion.div
              key={i}
              className="fx-coin"
              initial={{ x: from.x, y: from.y, opacity: 0, scale: 0.6 }}
              animate={{ x: [from.x, (from.x + to.x) / 2, to.x], y: [from.y, Math.min(from.y, to.y) - 60, to.y], opacity: [0, 1, 1, 0], scale: [0.6, 1, 0.8] }}
              transition={{ duration: dur, delay: i * 0.08, ease: 'easeInOut' }}
            />
          ))}
          <motion.div className="fx-float" initial={{ x: to.x, y: to.y, opacity: 0 }} animate={{ y: to.y - 40, opacity: [0, 1, 0] }} transition={{ duration: dur + 0.3, delay: dur * 0.6 }}>
            +{fx.amount} 金
          </motion.div>
        </>
      );
    case 'build':
      return (
        <motion.div className="fx-build" initial={{ x: to.x, y: to.y - 80, opacity: 0, scale: 1.4 }} animate={{ y: to.y - 20, opacity: [0, 1, 1, 0], scale: 1 }} transition={{ duration: dur * 1.3 }}>
          建造 · {buildingName(fx.defId)}
        </motion.div>
      );
    case 'seize':
      return (
        <motion.div className="fx-seize" initial={{ x: to.x, y: to.y, opacity: 0, scale: 0.6 }} animate={{ opacity: [0, 1, 1, 0], scale: [0.6, 1.1, 1] }} transition={{ duration: dur * 1.4 }}>
          征调！{buildingName(fx.defId)}
        </motion.div>
      );
    case 'reveal': {
      const info = roleInfo(fx.role);
      return (
        <motion.div
          className="fx-reveal"
          style={{ left: to.x, top: to.y }}
          initial={{ rotateY: 180, opacity: 0, scale: 0.7 }}
          animate={{ rotateY: 0, opacity: [0, 1, 1, 0], scale: [0.7, 1, 1, 0.9] }}
          transition={{ duration: dur * 1.4, times: [0, 0.25, 0.8, 1] }}
        >
          <div className="fx-reveal-art">
            <RolePortrait role={fx.role} />
          </div>
          <div className="fx-reveal-name">
            {info.order}·{info.name}
          </div>
        </motion.div>
      );
    }
    case 'fog':
      return (
        <motion.div
          className="fx-fog"
          style={{ left: to.x, top: to.y }}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: [0, 0.95, 0.8, 0], scale: [0.4, 1.6, 2.2, 2.6] }}
          transition={{ duration: dur * 1.8 }}
        />
      );
  }
}

export function FxLayer() {
  const fx = useGame((s) => s.fx);
  const speed = useGame((s) => s.speed);
  const dropFx = useGame((s) => s.dropFx);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) fx.forEach((f) => dropFx(f.id));
  }, [reduce, fx, dropFx]);
  if (reduce) return null;
  return (
    <div className="fx-layer" aria-hidden>
      {fx.map((f) => (
        <FxItem key={f.id} fx={f} speed={speed} />
      ))}
    </div>
  );
}
