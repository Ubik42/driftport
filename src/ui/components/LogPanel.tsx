import { useEffect, useRef } from 'react';
import { useGame } from '../store';

export function LogPanel() {
  const log = useGame((s) => s.log);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log.length]);
  return (
    <aside className="log-panel">
      <div className="log-title">对局日志</div>
      <div className="log-list" ref={ref}>
        {log.map((e) => (
          <div key={e.id} className={`log-line${e.private ? ' is-private' : ''}${e.tone ? ' tone-' + e.tone : ''}`}>
            {e.text}
          </div>
        ))}
      </div>
    </aside>
  );
}
