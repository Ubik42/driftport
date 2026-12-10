// 对局日志：右侧可折叠抽屉。收起时在边缘显示最近 3 条事件的简要气泡。
import { useEffect, useRef } from 'react';
import { useGame, type LogEntry } from '../store';
import { IconLog } from './Icons';

function groupByRound(log: LogEntry[]) {
  const groups: { round: number; items: LogEntry[] }[] = [];
  for (const e of log) {
    const g = groups[groups.length - 1];
    if (g && g.round === e.round) g.items.push(e);
    else groups.push({ round: e.round, items: [e] });
  }
  return groups;
}

export function LogTicker({ onOpen }: { onOpen(): void }) {
  const log = useGame((s) => s.log);
  const recent = log.filter((e) => e.tone !== 'round').slice(-3);
  return (
    <div className="log-ticker" aria-live="polite">
      {recent.map((e) => (
        <button key={e.id} type="button" className={`tick${e.private ? ' is-private' : ''}${e.tone ? ' tone-' + e.tone : ''}`} onClick={onOpen} title="打开对局日志">
          {e.text}
        </button>
      ))}
      <button type="button" className="log-tab" onClick={onOpen} title="打开对局日志（L）">
        <IconLog />
        <span>日志</span>
      </button>
    </div>
  );
}

export function LogPanel({ open, onClose }: { open: boolean; onClose(): void }) {
  const log = useGame((s) => s.log);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && open) el.scrollTop = el.scrollHeight;
  }, [log.length, open]);
  return (
    <aside className={`log-drawer${open ? ' is-open' : ''}`} aria-hidden={!open}>
      <div className="log-head">
        <span className="log-title">对局日志</span>
        <button type="button" className="tbtn" onClick={onClose} aria-label="收起日志">
          收起 ›
        </button>
      </div>
      <div className="log-list" ref={ref}>
        {groupByRound(log).map((g) => (
          <section key={`${g.round}-${g.items[0].id}`} className="log-group">
            <div className="log-round">第 {g.round} 轮</div>
            {g.items.map((e) => (
              <div key={e.id} className={`log-line${e.private ? ' is-private' : ''}${e.tone ? ' tone-' + e.tone : ''}`}>
                {e.text}
              </div>
            ))}
          </section>
        ))}
      </div>
    </aside>
  );
}
