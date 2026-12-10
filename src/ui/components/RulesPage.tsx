// 规则手册：皮面装帧 + 羊皮纸页。左页目录，右页章节；角色速查、奇观速查、示例回合图解。
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { MarvelArt, RolePortrait, SuitIcon } from '../../art';
import { MARVEL_QUICKREF, NEWBIE_TIPS, ROLE_FLAVOR, ROLE_QUICKREF, RULE_SECTIONS, SUIT_FLAVOR } from '../../content';
import type { Suit } from '../../engine/types';
import { SUIT_COLOR, SUIT_LABEL } from '../labels';
import { useReducedMotion } from '../prefs';
import { useGame } from '../store';
import { SkyScene } from './menu/SkyScene';
import { ExampleRound } from './rules/ExampleRound';
import '../styles/rules.css';

interface Chapter {
  id: string;
  title: string;
  part: string;
  render(): ReactNode;
}

const SUITS: Suit[] = ['trade', 'shrine', 'academy', 'guard', 'marvel'];

function Section({ id }: { id: string }) {
  const s = RULE_SECTIONS.find((x) => x.id === id)!;
  return (
    <>
      {s.paragraphs.map((p, i) => (
        <p key={i} className={i === 0 ? 'dp-lead' : undefined}>
          {p}
        </p>
      ))}
      {s.bullets && (
        <ul className="dp-rule-list">
          {s.bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      )}
      {id === 'suits' && (
        <div className="dp-suits">
          {SUITS.map((k) => (
            <div key={k} className="dp-suit" style={{ ['--suit' as string]: SUIT_COLOR[k] }}>
              <span className="dp-suit-icon">
                <SuitIcon suit={k} size="100%" />
              </span>
              <b>{SUIT_LABEL[k]}</b>
              <span>{SUIT_FLAVOR[k].text}</span>
            </div>
          ))}
        </div>
      )}
      {id === 'scoring' && (
        <div className="dp-score-sample">
          <div>
            <span>建筑费用合计</span>
            <b>21</b>
          </div>
          <div>
            <span>五色齐全</span>
            <b>+3</b>
          </div>
          <div>
            <span>首个建满 7 座</span>
            <b>+4</b>
          </div>
          <div>
            <span>奇观额外分（镀金之门）</span>
            <b>+2</b>
          </div>
          <div className="sum">
            <span>总分</span>
            <b>30</b>
          </div>
        </div>
      )}
    </>
  );
}

const CHAPTERS: Chapter[] = [
  ...RULE_SECTIONS.map((s, i) => ({ id: s.id, title: s.title, part: i < 4 ? '卷一 · 基础' : '卷二 · 流程', render: () => <Section id={s.id} /> })),
  {
    id: 'roles',
    title: '角色速查',
    part: '卷三 · 速查',
    render: () => (
      <div className="dp-role-cards">
        {ROLE_QUICKREF.map((r) => (
          <article key={r.id} className="dp-role-card" style={r.suit ? { ['--suit' as string]: SUIT_COLOR[r.suit] } : undefined}>
            <div className="dp-role-art">
              <RolePortrait role={r.id} size="100%" />
              <span className="dp-role-order">{r.order}</span>
            </div>
            <div className="dp-role-body">
              <h4>
                {r.name}
                {r.suit && <span className="dp-chip">{SUIT_LABEL[r.suit]}收入</span>}
              </h4>
              <p>{r.ability}</p>
              <p className="dp-role-tip">
                <b>心得</b>
                {r.tip}
              </p>
              <p className="dp-role-flavor">{ROLE_FLAVOR[r.id]}</p>
            </div>
          </article>
        ))}
      </div>
    ),
  },
  {
    id: 'marvels',
    title: '奇观速查',
    part: '卷三 · 速查',
    render: () => (
      <>
        <p className="dp-lead">奇观是紫色建筑，每种只有 1 张。它们的效果是建筑效果，不受雾封影响。</p>
        <div className="dp-marvels">
          {MARVEL_QUICKREF.map((m) => (
            <article key={m.id} className="dp-marvel">
              <div className="dp-marvel-art">
                <MarvelArt id={m.id} size="100%" />
                <span className="dp-marvel-cost">{m.cost}</span>
              </div>
              <h4>{m.name}</h4>
              <p>{m.effect}</p>
            </article>
          ))}
        </div>
      </>
    ),
  },
  {
    id: 'example',
    title: '示例回合',
    part: '卷四 · 实战',
    render: () => (
      <>
        <p className="dp-lead">下面是 5 人局中的一轮。跟着钟序走一遍，就能看懂推理、雾封与征调如何彼此咬合。</p>
        <ExampleRound />
      </>
    ),
  },
  {
    id: 'tips',
    title: '新手札记',
    part: '卷四 · 实战',
    render: () => (
      <>
        <ol className="dp-tips-list">
          {NEWBIE_TIPS.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ol>
        <h3 className="dp-sub">快捷键</h3>
        <table className="dp-keys">
          <tbody>
            {[
              ['G', '拿 2 金'],
              ['D', '抽牌'],
              ['E', '结束回合'],
              ['空格', '观战时暂停 / 继续'],
              ['Esc', '关闭弹层'],
              ['← →', '翻阅本手册'],
            ].map(([k, v]) => (
              <tr key={k}>
                <td>
                  <kbd className="dp-kbd">{k}</kbd>
                </td>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </>
    ),
  },
];

export function RulesPage() {
  const setScreen = useGame((s) => s.setScreen);
  const reduced = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState(1);
  const pageRef = useRef<HTMLDivElement>(null);
  const ch = CHAPTERS[idx];

  const go = (i: number) => {
    if (i < 0 || i >= CHAPTERS.length || i === idx) return;
    setDir(i > idx ? 1 : -1);
    setIdx(i);
  };

  useEffect(() => {
    pageRef.current?.scrollTo({ top: 0 });
  }, [idx]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (useGame.getState().settingsOpen) return;
      if (e.key === 'ArrowRight') go(idx + 1);
      else if (e.key === 'ArrowLeft') go(idx - 1);
      else if (e.key === 'Escape') setScreen('menu');
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  let lastPart = '';
  return (
    <div className="dp-rules">
      <SkyScene dim />
      <div className="dp-book">
        <div className="dp-book-spine" aria-hidden="true" />
        <aside className="dp-page dp-page-left">
          <div className="dp-book-crest" aria-hidden="true">
            ✦
          </div>
          <h1 className="dp-book-title">议会手册</h1>
          <div className="dp-book-sub">浮港议会 · 规则与速查</div>
          <nav className="dp-toc" aria-label="目录">
            {CHAPTERS.map((c, i) => {
              const head = c.part !== lastPart ? c.part : null;
              lastPart = c.part;
              return (
                <div key={c.id}>
                  {head && <div className="dp-toc-part">{head}</div>}
                  <button type="button" className={`dp-toc-item${i === idx ? ' is-on' : ''}`} onClick={() => go(i)}>
                    <span className="dp-toc-title">{c.title}</span>
                    <span className="dp-toc-dots" />
                    <span className="dp-toc-page">{i + 1}</span>
                  </button>
                </div>
              );
            })}
          </nav>
          <button type="button" className="dp-btn dp-btn-gold dp-book-back" onClick={() => setScreen('menu')}>
            合上手册
          </button>
        </aside>

        <section className="dp-page dp-page-right">
          <div className="dp-mobile-toc">
            <button type="button" className="dp-btn dp-btn-ghost" onClick={() => setScreen('menu')}>
              ← 返回
            </button>
            <select value={idx} onChange={(e) => go(Number(e.target.value))} aria-label="章节">
              {CHAPTERS.map((c, i) => (
                <option key={c.id} value={i}>
                  {i + 1}. {c.title}
                </option>
              ))}
            </select>
          </div>
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div
              key={ch.id}
              ref={pageRef}
              className="dp-page-scroll"
              custom={dir}
              initial={reduced ? { opacity: 0 } : { opacity: 0, rotateY: dir * 18, x: dir * 30 }}
              animate={{ opacity: 1, rotateY: 0, x: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, rotateY: -dir * 12, x: -dir * 20 }}
              transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <div className="dp-chapter-part">{ch.part}</div>
              <h2 className="dp-chapter-title">
                <span className="dp-chapter-num">{idx + 1}</span>
                {ch.title}
              </h2>
              <div className="dp-ornament" aria-hidden="true">
                <span />
                ❦
                <span />
              </div>
              <div className="dp-chapter-body">{ch.render()}</div>
            </motion.div>
          </AnimatePresence>
          <footer className="dp-page-foot">
            <button type="button" className="dp-turn" onClick={() => go(idx - 1)} disabled={idx === 0}>
              ← {idx > 0 ? CHAPTERS[idx - 1].title : ''}
            </button>
            <span className="dp-folio">
              — {idx + 1} / {CHAPTERS.length} —
            </span>
            <button type="button" className="dp-turn" onClick={() => go(idx + 1)} disabled={idx === CHAPTERS.length - 1}>
              {idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1].title : ''} →
            </button>
          </footer>
        </section>
      </div>
    </div>
  );
}
