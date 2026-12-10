// 加载提示语轮播（flavor.ts 的 LOADING_TIPS）。
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { LOADING_TIPS } from '../../../content';

export function LoadingTips({ interval = 5200, className }: { interval?: number; className?: string }) {
  const [i, setI] = useState(() => Math.floor(Math.random() * LOADING_TIPS.length));
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % LOADING_TIPS.length), interval);
    return () => clearInterval(t);
  }, [interval]);
  return (
    <div className={`dp-tips${className ? ' ' + className : ''}`} aria-live="polite">
      <span className="dp-tips-mark" aria-hidden="true">
        ✦
      </span>
      <motion.span key={i} className="dp-tips-text" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
        {LOADING_TIPS[i]}
      </motion.span>
    </div>
  );
}
