// 议会召集面板：人数、难度、模式、对手人物卡（可点选、可随机）、关系网。
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, type CSSProperties } from 'react';
import { RELATIONS, type Relation } from '../../../content';
import { NpcPortrait } from '../../../art';
import { PERSONAS, personaById } from '../../adapters/content';
import { DIFFICULTY_LABEL, type Difficulty } from '../../labels';
import { randomSeed, useGame } from '../../store';
import { PersonaCard } from './PersonaCard';

const DIFFICULTY_INFO: Record<Difficulty, { desc: string; time: string }> = {
  easy: { desc: '凭直觉出牌，偶尔犯错，适合熟悉规则。', time: '几乎即时' },
  normal: { desc: '会算账、会防掮客，按人设性格稳步发展。', time: '几乎即时' },
  hard: { desc: '推断你的角色并推演后续，几步之内会针对领先者。', time: '每步约 0.15 秒' },
  master: { desc: '更深的推演与更准的推断，诈选与报复都更老练。', time: '每步约 0.5 秒' },
};

const KIND_LABEL: Record<Relation['kind'], string> = { rival: '宿敌', friend: '盟友', mentor: '师徒' };

interface Props {
  spectate: boolean;
  onBack(): void;
  onStart(): void;
}

export function CouncilSetup({ spectate, onBack, onStart }: Props) {
  const setup = useGame((s) => s.setup);
  const setSetup = useGame((s) => s.setSetup);
  const aiSeats = spectate ? setup.playerCount : setup.playerCount - 1;
  const slots = Array.from({ length: aiSeats }, (_, i) => setup.personaChoice[i] ?? 'random');

  const writeSlots = (next: string[]) => {
    const full = [...setup.personaChoice];
    next.forEach((v, i) => (full[i] = v));
    for (let i = next.length; i < 6; i++) full[i] = full[i] ?? 'random';
    setSetup({ personaChoice: full });
  };

  const toggle = (id: string) => {
    const idx = slots.indexOf(id);
    const next = [...slots];
    if (idx >= 0) next[idx] = 'random';
    else {
      const free = next.indexOf('random');
      next[free >= 0 ? free : next.length - 1] = id;
    }
    writeSlots(next);
  };

  const randomize = () => {
    const pool = [...PERSONAS].sort(() => Math.random() - 0.5);
    writeSlots(slots.map((_, i) => pool[i].id));
  };
  const clearAll = () => writeSlots(slots.map(() => 'random'));

  const chosen = slots.filter((s) => s !== 'random');
  const relations = useMemo(
    () => RELATIONS.filter((r) => chosen.includes(r.a) && chosen.includes(r.b)),
    [chosen.join(',')],
  );

  return (
    <motion.section
      className="dp-council"
      initial={{ opacity: 0, y: 30, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.98 }}
      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      aria-label="议会召集"
    >
      <header className="dp-council-head">
        <button type="button" className="dp-btn dp-btn-ghost" onClick={onBack}>
          ← 返回
        </button>
        <div className="dp-council-title">
          <h2>{spectate ? '列席观战' : '召集议会'}</h2>
          <span>{spectate ? '全部席位由 NPC 落座，你在旁听席观看' : '选定席数、对手与他们的老练程度'}</span>
        </div>
        <button type="button" className="dp-btn dp-btn-gold dp-btn-lg" onClick={onStart}>
          {spectate ? '开始观战' : '开启议会'}
        </button>
      </header>

      <div className="dp-council-body">
        <aside className="dp-council-side">
          <div className="dp-field">
            <div className="dp-field-label">席数</div>
            <div className="dp-seats">
              {([4, 5, 6] as const).map((n) => (
                <button key={n} type="button" className={`dp-seat-opt${setup.playerCount === n ? ' is-on' : ''}`} onClick={() => setSetup({ playerCount: n })}>
                  <span className="dp-seat-ring" aria-hidden="true">
                    {Array.from({ length: n }, (_, k) => (
                      <i key={k} style={{ transform: `rotate(${(360 / n) * k}deg) translateY(-15px)` }} className={!spectate && k === 0 ? 'is-you' : ''} />
                    ))}
                  </span>
                  <b>{n} 人</b>
                </button>
              ))}
            </div>
          </div>

          <div className="dp-field">
            <div className="dp-field-label">对手老练程度</div>
            <div className="dp-diff">
              {(Object.keys(DIFFICULTY_LABEL) as Difficulty[]).map((d, i) => (
                <button key={d} type="button" className={`dp-diff-opt${setup.difficulty === d ? ' is-on' : ''}`} onClick={() => setSetup({ difficulty: d })}>
                  <span className="dp-diff-pips" aria-hidden="true">
                    {[0, 1, 2, 3].map((k) => (
                      <i key={k} className={k <= i ? 'on' : ''} />
                    ))}
                  </span>
                  <span className="dp-diff-text">
                    <b>{DIFFICULTY_LABEL[d]}</b>
                    {setup.difficulty === d && <span>{DIFFICULTY_INFO[d].desc}</span>}
                  </span>
                  <span className="dp-diff-time">{DIFFICULTY_INFO[d].time}</span>
                </button>
              ))}
            </div>
          </div>

          <details className="dp-field dp-advanced">
            <summary>高级：随机种子</summary>
            <div className="dp-seed">
              <input
                type="number"
                aria-label="随机种子"
                value={setup.seed}
                onChange={(e) => setSetup({ seed: Math.max(0, Math.floor(Number(e.target.value) || 0)) })}
              />
              <button type="button" className="dp-btn dp-btn-ghost" onClick={() => setSetup({ seed: randomSeed() })}>
                换一个
              </button>
            </div>
          </details>
        </aside>

        <div className="dp-council-main">
          <div className="dp-slots-row">
            <div className="dp-field-label">
              对手席位 <em>{chosen.length}/{aiSeats} 已指定，其余开局随机</em>
            </div>
            <div className="dp-slot-actions">
              <button type="button" className="dp-btn dp-btn-ghost" onClick={randomize}>
                ⟳ 随机抽选
              </button>
              <button type="button" className="dp-btn dp-btn-ghost" onClick={clearAll} disabled={!chosen.length}>
                全部随机
              </button>
            </div>
          </div>
          <div className="dp-slots">
            {slots.map((id, i) => {
              const p = id !== 'random' ? personaById(id) : undefined;
              return (
                <button
                  key={i}
                  type="button"
                  className={`dp-slot${p ? ' is-set' : ''}`}
                  style={p ? ({ '--pc': p.color } as CSSProperties) : undefined}
                  onClick={() => p && toggle(p.id)}
                  title={p ? `移出 ${p.name}` : '空席：开局随机分配'}
                >
                  <span className="dp-slot-portrait">
                    <AnimatePresence mode="wait">
                      {p ? (
                        <motion.span key={p.id} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}>
                          <NpcPortrait id={p.portrait} size="100%" />
                        </motion.span>
                      ) : (
                        <motion.span key="q" className="dp-slot-q" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                          ?
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </span>
                  <span className="dp-slot-name">{p ? p.name : '随机'}</span>
                </button>
              );
            })}
          </div>

          <div className="dp-relations" aria-live="polite">
            <div className="dp-field-label">席间恩怨</div>
            {relations.length ? (
              <ul>
                {relations.map((r) => {
                  const a = personaById(r.a)!;
                  const b = personaById(r.b)!;
                  return (
                    <li key={r.a + r.b} className={`dp-rel dp-rel-${r.kind}`} title={r.note}>
                      <b>{a.name}</b>
                      <span className="dp-rel-link">{r.kind === 'rival' ? '⚔' : r.kind === 'friend' ? '❦' : '✎'}</span>
                      <b>{b.name}</b>
                      <span className="dp-rel-kind">{KIND_LABEL[r.kind]}</span>
                      <span className="dp-rel-note">{r.note}</span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="dp-muted">{chosen.length < 2 ? '指定两位以上对手后，这里会显示他们之间的旧账。' : '这几位彼此之间没有旧账——至少目前没有。'}</p>
            )}
          </div>
          <div className="dp-roster">
            {PERSONAS.map((p) => {
              const idx = slots.indexOf(p.id);
              return <PersonaCard key={p.id} persona={p} seat={idx >= 0 ? idx : null} onClick={() => toggle(p.id)} />;
            })}
          </div>

        </div>
      </div>
    </motion.section>
  );
}
