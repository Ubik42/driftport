// 终局体验：计分仪式（按名次倒序揭示、分项累加、冠军登台与台词）+ 全局回顾（城区全景、角色时间线、本局高光）。
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import type { GameState, PlayerId, ScoreLine, Suit } from '../../../engine/types';
import type { Persona } from '../../../content/types';
import { BuildingArt, CrownSeatIcon, FogIcon, GoldIcon, NpcPortrait, RolePortrait, SuitIcon, type NpcMood } from '../../../art';
import { chooseLine } from '../../adapters/ai';
import { getBuildingDef, ROLE_BY_ID } from '../../adapters/engine';
import { SUIT_COLOR, SUIT_LABEL } from '../../labels';
import { useMenuIntent, useReducedMotion } from '../../prefs';
import { useGame } from '../../store';
import { CountUp } from './CountUp';
import { finalScores, highlights, roleName, roleTimeline, suitsOf, type HighlightIcon } from './recap';
import '../../styles/endgame.css';

type Tab = 'score' | 'city' | 'timeline' | 'highlights';
const TABS: { id: Tab; label: string }[] = [
  { id: 'score', label: '计票' },
  { id: 'city', label: '城区全景' },
  { id: 'timeline', label: '角色时间线' },
  { id: 'highlights', label: '本局高光' },
];

const PARTS: { key: keyof ScoreLine; label: string }[] = [
  { key: 'buildings', label: '建筑' },
  { key: 'fiveSuits', label: '五色' },
  { key: 'completion', label: '建满' },
  { key: 'marvels', label: '奇观' },
];
const STEPS = PARTS.length + 2; // 入场 + 4 分项 + 总分
const TICK = 260;
const SEAT_NAMES = ['首席', '次席', '三席', '四席', '五席', '六席'];

/** 已播放过仪式的对局（重新打开计分时不重播）。 */
const played = new Set<string>();

interface Props {
  s: GameState;
  me: PlayerId | null;
  personas: (Persona | null)[];
  onClose(): void;
}

function Face({ persona, size, mood }: { persona: Persona | null; size: number | string; mood?: NpcMood }) {
  if (persona) return <NpcPortrait id={persona.portrait} size={size} mood={mood} />;
  return (
    <span className="dp-you-face" style={{ width: size, height: size }}>
      <CrownSeatIcon size="56%" />
      <b>你</b>
    </span>
  );
}

export function Endgame({ s, me, personas, onClose }: Props) {
  const reduced = useReducedMotion();
  const rematch = useGame((st) => st.rematch);
  const toMenu = useGame((st) => st.toMenu);
  const setIntent = useMenuIntent((st) => st.setIntent);
  const gameKey = `${s.config.seed}:${s.round}:${s.players.map((p) => p.name).join()}`;
  const already = played.has(gameKey) || reduced;

  const lines = useMemo(() => [...finalScores(s)].sort((a, b) => a.rank - b.rank), [s]);
  const n = lines.length;
  const nameOf = (p: PlayerId) => (p === me ? '你' : (s.players[p]?.name ?? `玩家${p + 1}`));
  const winner = lines[0];

  const [tab, setTab] = useState<Tab>('score');
  const [tick, setTick] = useState(already ? n * STEPS : 0);
  const done = tick >= n * STEPS;
  const [champion, setChampion] = useState(already);

  useEffect(() => {
    if (done) return;
    const t = window.setTimeout(() => setTick((x) => x + 1), tick === 0 ? 700 : TICK);
    return () => window.clearTimeout(t);
  }, [tick, done]);
  useEffect(() => {
    if (!done || champion) return;
    const t = window.setTimeout(() => setChampion(true), 650);
    return () => window.clearTimeout(t);
  }, [done, champion]);
  useEffect(() => {
    if (champion) played.add(gameKey);
  }, [champion, gameKey]);

  const skip = () => {
    setTick(n * STEPS);
    setChampion(true);
  };

  // 台词只生成一次
  const quotes = useMemo(() => {
    const out: Record<number, string | null> = {};
    for (const l of lines) {
      const persona = personas[l.player];
      if (!persona) continue;
      const win = l.rank === 1;
      out[l.player] = chooseLine(persona, win ? 'win' : 'lose', win ? {} : { target: winner ? nameOf(winner.player) : '' });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines, personas]);

  const revealIndex = (rank: number) => n - rank; // 末名先揭示
  const levelOf = (rank: number) => Math.max(0, Math.min(STEPS, tick - revealIndex(rank) * STEPS));
  const revealing = lines.find((l) => {
    const lv = levelOf(l.rank);
    return lv > 0 && lv < STEPS;
  });

  return (
    <motion.div className="dp-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} role="dialog" aria-label="终局计分">
      <div className="dp-end-rays" aria-hidden="true" />
      <div className="dp-end-frame">
        <header className="dp-end-head">
          <div className="dp-end-title">
            <span className="dp-end-kicker">第 {s.round} 轮 · 议会闭幕</span>
            <h2>议会计票</h2>
          </div>
          <nav className="dp-end-tabs" role="tablist">
            {TABS.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'is-on' : ''} disabled={t.id !== 'score' && !champion} onClick={() => setTab(t.id)}>
                {t.label}
              </button>
            ))}
          </nav>
          <div className="dp-end-headr">
            {!champion && (
              <button type="button" className="dp-btn dp-btn-ghost" onClick={skip}>
                跳过动画
              </button>
            )}
          </div>
        </header>

        <div className="dp-end-body">
          <AnimatePresence initial={false}>
            {tab === 'score' && (
              <motion.div key="score" className="dp-tally" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="dp-stage">
                  <AnimatePresence mode="wait">
                    {champion && winner ? (
                      <motion.div
                        key="champ"
                        className="dp-champ"
                        style={{ '--pc': personas[winner.player]?.color ?? '#e9b949' } as CSSProperties}
                        initial={{ opacity: 0, scale: 0.85, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
                      >
                        <div className="dp-champ-halo" aria-hidden="true" />
                        <div className="dp-champ-crown" aria-hidden="true">
                          <CrownSeatIcon size="100%" />
                        </div>
                        <div className="dp-champ-portrait">
                          <Face persona={personas[winner.player]} size="100%" mood="happy" />
                        </div>
                        <div className="dp-champ-label">议会首席</div>
                        <div className="dp-champ-name">{nameOf(winner.player)}</div>
                        {personas[winner.player] && <div className="dp-champ-title">{personas[winner.player]!.title}</div>}
                        <div className="dp-champ-score">
                          <b>{winner.total}</b> 分
                        </div>
                        <motion.blockquote className="dp-champ-quote" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
                          {winner.player === me ? '议席归你了。浮港的钟声，下一轮由你来敲。' : (quotes[winner.player] ?? '议席已定。')}
                        </motion.blockquote>
                      </motion.div>
                    ) : (
                      <motion.div key="wait" className="dp-stage-wait" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
                        <div className="dp-stage-seal" aria-hidden="true">
                          <svg viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="44" fill="none" stroke="#c99a4b" strokeWidth="1.5" strokeDasharray="2 4" />
                            <circle cx="50" cy="50" r="32" fill="none" stroke="#f2d28a" strokeWidth="1" />
                            {Array.from({ length: 8 }, (_, k) => (
                              <text key={k} x="50" y="14" textAnchor="middle" fontSize="8" fill="#f2d28a" transform={`rotate(${k * 45} 50 50)`}>
                                {k + 1}
                              </text>
                            ))}
                            <path d="M50 24 L53 50 L50 55 L47 50 Z" fill="#e9b949" />
                          </svg>
                        </div>
                        <div className="dp-stage-text">{revealing ? `正在唱票：${SEAT_NAMES[revealing.rank - 1] ?? `第 ${revealing.rank} 名`}` : '议员落座，开始唱票'}</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="dp-board">
                  <div className="dp-board-head">
                    <span>名次</span>
                    <span>会长</span>
                    {PARTS.map((p) => (
                      <span key={p.key} className="c">
                        {p.label}
                      </span>
                    ))}
                    <span className="c">总分</span>
                  </div>
                  {lines.map((l) => {
                    const lv = levelOf(l.rank);
                    const persona = personas[l.player];
                    const cum = (k: number) => PARTS.slice(0, k).reduce((a, p) => a + (l[p.key] as number), 0);
                    const partsShown = Math.max(0, Math.min(PARTS.length, lv - 1));
                    const mood: NpcMood = !champion ? 'neutral' : l.rank === 1 ? 'happy' : l.rank === n ? 'angry' : 'neutral';
                    return (
                      <div
                        key={l.player}
                        className={`dp-row${lv > 0 ? ' is-in' : ''}${l.rank === 1 && champion ? ' is-win' : ''}${l.player === me ? ' is-me' : ''}`}
                        style={{ '--pc': persona?.color ?? '#e9b949' } as CSSProperties}
                      >
                        <span className="dp-rank">
                          <i>{l.rank}</i>
                          <small>{SEAT_NAMES[l.rank - 1]}</small>
                        </span>
                        <span className="dp-who">
                          <span className="dp-who-face">{lv > 0 ? <Face persona={persona} size="100%" mood={mood} /> : <span className="dp-who-q">?</span>}</span>
                          <span className="dp-who-text">
                            <b>{lv > 0 ? nameOf(l.player) : '……'}</b>
                            <AnimatePresence>
                              {champion && l.rank !== 1 && quotes[l.player] && (
                                <motion.q initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 + (n - l.rank) * 0.15 }}>
                                  {quotes[l.player]}
                                </motion.q>
                              )}
                            </AnimatePresence>
                          </span>
                        </span>
                        {PARTS.map((p, k) => {
                          const v = l[p.key] as number;
                          const on = partsShown > k;
                          return (
                            <span key={p.key} className={`dp-part c${on ? ' is-on' : ''}${on && v > 0 && k > 0 ? ' is-bonus' : ''}`}>
                              {on ? k > 0 ? v > 0 ? <CountUp value={v} active prefix="+" duration={0.35} instant={already} /> : '—' : <CountUp value={v} active duration={0.5} instant={already} /> : ''}
                            </span>
                          );
                        })}
                        <span className={`dp-total c${lv >= STEPS ? ' is-final' : ''}`}>
                          {lv > 1 ? <CountUp key={partsShown} value={cum(partsShown)} from={cum(Math.max(0, partsShown - 1))} active duration={0.35} instant={already} /> : ''}
                        </span>
                      </div>
                    );
                  })}
                  <p className="dp-tie-note">平分时比较最后一轮所持角色的钟序，高者胜。</p>
                </div>
              </motion.div>
            )}

            {tab === 'city' && (
              <motion.div key="city" className="dp-recap" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <CityPanorama s={s} lines={lines} personas={personas} nameOf={nameOf} />
              </motion.div>
            )}
            {tab === 'timeline' && (
              <motion.div key="tl" className="dp-recap" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <RoleTimeline s={s} lines={lines} personas={personas} nameOf={nameOf} />
              </motion.div>
            )}
            {tab === 'highlights' && (
              <motion.div key="hl" className="dp-recap" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <Highlights s={s} personas={personas} nameOf={nameOf} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <footer className={`dp-end-foot${champion ? ' is-ready' : ''}`}>
          <button type="button" className="dp-btn dp-btn-ghost" onClick={onClose}>
            查看桌面
          </button>
          <span className="dp-end-spacer" />
          {champion && tab === 'score' && (
            <button type="button" className="dp-btn" onClick={() => setTab('city')}>
              全局回顾 →
            </button>
          )}
          <button type="button" className="dp-btn dp-btn-ghost" onClick={toMenu}>
            主菜单
          </button>
          <button
            type="button"
            className="dp-btn"
            onClick={() => {
              setIntent('setup');
              toMenu();
            }}
          >
            换对手
          </button>
          <button type="button" className="dp-btn dp-btn-gold dp-btn-lg" onClick={rematch}>
            再来一局
          </button>
        </footer>
      </div>
    </motion.div>
  );
}

interface RecapProps {
  s: GameState;
  lines?: ScoreLine[];
  personas: (Persona | null)[];
  nameOf(p: PlayerId): string;
}

const SUIT_ORDER: Suit[] = ['trade', 'shrine', 'academy', 'guard', 'marvel'];

function CityPanorama({ s, lines = [], personas, nameOf }: RecapProps) {
  return (
    <div className="dp-cities">
      {lines.map((l) => {
        const p = s.players[l.player];
        const persona = personas[l.player];
        const suits = suitsOf(s, l.player);
        return (
          <section key={l.player} className="dp-city" style={{ '--pc': persona?.color ?? '#e9b949' } as CSSProperties}>
            <header>
              <span className="dp-city-face">
                <Face persona={persona} size="100%" />
              </span>
              <span className="dp-city-name">
                <b>{nameOf(l.player)}</b>
                <small>
                  {SEAT_NAMES[l.rank - 1]} · {l.total} 分 · {p.city.length} 座
                </small>
              </span>
              <span className="dp-city-suits" title="五色">
                {SUIT_ORDER.map((su) => (
                  <span key={su} className={`dp-suit-pip${suits.has(su) ? ' on' : ''}`} style={{ '--suit': SUIT_COLOR[su] } as CSSProperties} title={SUIT_LABEL[su]}>
                    <SuitIcon suit={su} size="100%" />
                  </span>
                ))}
              </span>
            </header>
            <div className="dp-city-row">
              {p.city.map((c, i) => {
                let def: ReturnType<typeof getBuildingDef> | null = null;
                try {
                  def = getBuildingDef(c.defId);
                } catch {
                  def = null;
                }
                const suit = def?.suit ?? 'trade';
                return (
                  <motion.figure
                    key={c.uid}
                    className="dp-bld"
                    style={{ '--suit': SUIT_COLOR[suit] } as CSSProperties}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 * i }}
                    title={def?.text ? `${def.name}：${def.text}` : def?.name}
                  >
                    <span className="dp-bld-art">
                      <BuildingArt defId={c.defId} suit={suit} size="100%" />
                    </span>
                    <span className="dp-bld-cost">{def?.cost ?? '?'}</span>
                    <figcaption>{def?.name ?? c.defId}</figcaption>
                  </motion.figure>
                );
              })}
              {!p.city.length && <span className="dp-muted">（空城）</span>}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function RoleTimeline({ s, lines = [], personas, nameOf }: RecapProps) {
  const tl = useMemo(() => roleTimeline(s), [s]);
  return (
    <div className="dp-tl-wrap">
      <table className="dp-tl">
        <thead>
          <tr>
            <th />
            {Array.from({ length: tl.rounds }, (_, i) => (
              <th key={i}>第 {i + 1} 轮</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lines.map((l) => (
            <tr key={l.player}>
              <th>
                <span className="dp-tl-who">
                  <span className="dp-tl-face">
                    <Face persona={personas[l.player]} size="100%" />
                  </span>
                  {nameOf(l.player)}
                </span>
              </th>
              {tl.rows[l.player].map((c, i) => (
                <td key={i}>
                  {c ? (
                    <span className={`dp-tl-cell${c.fogged ? ' is-fog' : ''}`} title={`${roleName(c.role)}${c.fogged ? '（被雾封）' : ''}${c.robbed ? `，被掮客收走 ${c.robbed} 金` : ''}`}>
                      <span className="dp-tl-art">
                        <RolePortrait role={c.role} size="100%" silenced={c.fogged} />
                      </span>
                      <span className="dp-tl-ord">{ROLE_BY_ID[c.role]?.order}</span>
                      <span className="dp-tl-name">{roleName(c.role)}</span>
                      {c.fogged && (
                        <span className="dp-tl-badge fog">
                          <FogIcon size={14} />
                        </span>
                      )}
                      {c.robbed != null && c.robbed > 0 && (
                        <span className="dp-tl-badge coin">−{c.robbed}</span>
                      )}
                    </span>
                  ) : (
                    <span className="dp-tl-empty">—</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="dp-tl-legend">
        <span className="dp-tl-badge fog">
          <FogIcon size={14} />
        </span>
        被雾封
        <span className="dp-tl-badge coin">−n</span>
        被掮客收账
      </p>
    </div>
  );
}

const HL_ICON: Record<HighlightIcon, (size: number) => ReactNode> = {
  build: (z) => <SuitIcon suit="trade" size={z} />,
  hammer: (z) => <SuitIcon suit="guard" size={z} />,
  fog: (z) => <FogIcon size={z} />,
  seize: (z) => <SuitIcon suit="guard" size={z} />,
  coin: (z) => <GoldIcon size={z} />,
  crown: (z) => <CrownSeatIcon size={z} />,
  marvel: (z) => <SuitIcon suit="marvel" size={z} />,
};

function Highlights({ s, personas, nameOf }: RecapProps) {
  const list = useMemo(() => highlights(s, nameOf), [s, nameOf]);
  if (!list.length) return <p className="dp-muted">这局风平浪静，没有特别的高光。</p>;
  return (
    <div className="dp-hl-grid">
      {list.map((h, i) => (
        <motion.article
          key={h.id}
          className={`dp-hl dp-hl-${h.icon}`}
          style={{ '--pc': personas[h.who]?.color ?? '#e9b949' } as CSSProperties}
          initial={{ opacity: 0, y: 18, rotateX: -12 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ delay: i * 0.08, duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <span className="dp-hl-icon">{HL_ICON[h.icon](30)}</span>
          <span className="dp-hl-title">{h.title}</span>
          <span className="dp-hl-value">{h.value}</span>
          <span className="dp-hl-who">
            <span className="dp-hl-face">
              <Face persona={personas[h.who]} size="100%" />
            </span>
            {nameOf(h.who)}
          </span>
          <span className="dp-hl-detail">{h.detail}</span>
        </motion.article>
      ))}
    </div>
  );
}
