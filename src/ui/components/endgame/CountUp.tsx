import { animate } from 'motion/react';
import { useEffect, useState } from 'react';

/** 数字累加动画：active 变为 true 时从 from 计到 value。instant 时直接显示终值。 */
export function CountUp({ value, active, from = 0, duration = 0.6, instant, prefix = '' }: { value: number; active: boolean; from?: number; duration?: number; instant?: boolean; prefix?: string }) {
  const [v, setV] = useState(instant && active ? value : from);
  useEffect(() => {
    if (!active) {
      setV(from);
      return;
    }
    if (instant) {
      setV(value);
      return;
    }
    const c = animate(from, value, { duration, ease: [0.2, 0.8, 0.2, 1], onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [active, value, from, duration, instant]);
  return (
    <span className="dp-num">
      {prefix}
      {v}
    </span>
  );
}
