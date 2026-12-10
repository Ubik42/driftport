// 主菜单：标题画面（云海、飞艇、金箔大标题）→ 议会召集面板 → 召集过场。
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { GAME_SUBTITLE, GAME_TITLE, GAME_TITLE_EN } from '../../content';
import { useMenuIntent } from '../prefs';
import { useGame } from '../store';
import { CouncilSetup } from './menu/CouncilSetup';
import { LoadingTips } from './menu/LoadingTips';
import { SkyScene } from './menu/SkyScene';
import '../styles/menu.css';

type View = 'title' | 'setup' | 'convening';

const ENTRIES = [
  { id: 'play', label: '开始对局', sub: '与 NPC 会长同桌议事', key: 'Enter' },
  { id: 'watch', label: '观战', sub: '全由 NPC 对弈，看他们勾心斗角', key: 'W' },
  { id: 'rules', label: '规则', sub: '议会手册与角色速查', key: 'R' },
  { id: 'settings', label: '设置', sub: '声音、速度、动效与引导', key: 'S' },
] as const;

export function MainMenu() {
  const intent = useMenuIntent((s) => s.intent);
  const setIntent = useMenuIntent((s) => s.setIntent);
  const setup = useGame((s) => s.setup);
  const { setSetup, startGame, setScreen, setSettingsOpen } = useGame.getState();
  const [view, setView] = useState<View>(intent === 'title' ? 'title' : 'setup');
  const [spectate, setSpectate] = useState(intent === 'spectate' || (intent === 'setup' && setup.spectate));
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (intent !== 'title') setIntent('title');
  }, [intent, setIntent]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const openSetup = (watch: boolean) => {
    setSpectate(watch);
    setView('setup');
  };

  const begin = () => {
    setSetup({ spectate });
    setView('convening');
    timer.current = window.setTimeout(() => startGame({ ...useGame.getState().setup, spectate }), 1500);
  };

  const onEntry = (id: (typeof ENTRIES)[number]['id']) => {
    if (id === 'play') openSetup(false);
    else if (id === 'watch') openSetup(true);
    else if (id === 'rules') setScreen('rules');
    else setSettingsOpen(true);
  };

  // 键盘入口
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.ctrlKey || e.metaKey || e.altKey) return;
      if (useGame.getState().settingsOpen) return;
      const k = e.key.toLowerCase();
      if (view === 'title') {
        if (k === 'enter') openSetup(false);
        else if (k === 'w') openSetup(true);
        else if (k === 'r') setScreen('rules');
        else if (k === 's') setSettingsOpen(true);
      } else if (view === 'setup' && k === 'escape') setView('title');
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [view]);

  return (
    <div className={`dp-menu is-${view}`}>
      <SkyScene dim={view !== 'title'} />

      <AnimatePresence>
        {view === 'title' && (
          <motion.div key="title" className="dp-title-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5 }}>
            <div className="dp-hero">
              <motion.div className="dp-hero-en" initial={{ opacity: 0, letterSpacing: '1.2em' }} animate={{ opacity: 1, letterSpacing: '0.6em' }} transition={{ duration: 1.6, ease: [0.2, 0.8, 0.2, 1] }}>
                {GAME_TITLE_EN.toUpperCase()}
              </motion.div>
              <motion.h1 className="dp-hero-title" initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ duration: 1.2, delay: 0.2, ease: [0.2, 0.8, 0.2, 1] }}>
                <span className="dp-foil" data-text={GAME_TITLE}>
                  {GAME_TITLE}
                </span>
              </motion.h1>
              <motion.div className="dp-hero-rule" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1, delay: 0.7 }} aria-hidden="true">
                <span />
                <i>✦</i>
                <span />
              </motion.div>
              <motion.p className="dp-hero-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1 }}>
                {GAME_SUBTITLE}
              </motion.p>
            </div>

            <nav className="dp-entries" aria-label="主菜单">
              {ENTRIES.map((e, i) => (
                <motion.button
                  key={e.id}
                  type="button"
                  className={`dp-entry${i === 0 ? ' is-primary' : ''}`}
                  onClick={() => onEntry(e.id)}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.1 + i * 0.09, duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  <span className="dp-entry-label">{e.label}</span>
                  <span className="dp-entry-sub">{e.sub}</span>
                  <kbd className="dp-entry-key">{e.key}</kbd>
                </motion.button>
              ))}
            </nav>

            <motion.footer className="dp-title-foot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}>
              <LoadingTips />
            </motion.footer>
          </motion.div>
        )}

        {view === 'setup' && <CouncilSetup key="setup" spectate={spectate} onBack={() => setView('title')} onStart={begin} />}

        {view === 'convening' && (
          <motion.div key="conv" className="dp-convening" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <div className="dp-convening-seal" aria-hidden="true">
              <svg viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="44" fill="none" stroke="var(--brass, #c99a4b)" strokeWidth="1.5" strokeDasharray="3 5" />
                <circle cx="50" cy="50" r="34" fill="none" stroke="var(--brass-hi, #f2d28a)" strokeWidth="1" />
                {Array.from({ length: 8 }, (_, k) => (
                  <line key={k} x1="50" y1="10" x2="50" y2="18" stroke="var(--brass-hi, #f2d28a)" strokeWidth="2" transform={`rotate(${k * 45} 50 50)`} />
                ))}
                <path d="M50 22 L54 50 L50 56 L46 50 Z" fill="var(--gold, #e9b949)" />
              </svg>
            </div>
            <h2>{spectate ? '议会开庭，旁听席已就座' : '议会召集中'}</h2>
            <LoadingTips interval={1400} className="is-center" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
