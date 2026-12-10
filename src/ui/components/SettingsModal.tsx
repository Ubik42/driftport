// 设置：声音（接 src/audio）、对局节奏、画面、引导、在线台词。
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { loadApiKey, loadLlmEnabled, saveApiKey, saveLlmEnabled } from '../adapters/llm';
import { playPreview, useAudioSettings } from '../../audio';
import { SPEEDS } from '../labels';
import { usePrefs } from '../prefs';
import { useGame } from '../store';
import '../styles/settings.css';

function Switch({ checked, onChange, label }: { checked: boolean; onChange(v: boolean): void; label: string }) {
  return (
    <label className="dp-switch" aria-label={label}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="dp-switch-track" />
    </label>
  );
}

function Row({ title, desc, children }: { title: string; desc?: ReactNode; children: ReactNode }) {
  return (
    <div className="dp-set-row">
      <div className="dp-set-text">
        <div className="dp-set-title">{title}</div>
        {desc && <div className="dp-set-desc">{desc}</div>}
      </div>
      <div className="dp-set-ctrl">{children}</div>
    </div>
  );
}

function Range({ value, onChange, disabled, label }: { value: number; onChange(v: number): void; disabled?: boolean; label: string }) {
  return (
    <div className="dp-range-wrap">
      <input
        type="range"
        className="dp-range"
        min={0}
        max={100}
        value={Math.round(value * 100)}
        disabled={disabled}
        aria-label={label}
        style={{ '--v': `${Math.round(value * 100)}%` } as CSSProperties}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
      />
      <span className="dp-range-val">{Math.round(value * 100)}</span>
    </div>
  );
}

const TABS = [
  { id: 'sound', label: '声音' },
  { id: 'play', label: '对局' },
  { id: 'view', label: '画面与引导' },
  { id: 'llm', label: '在线台词' },
] as const;
type Tab = (typeof TABS)[number]['id'];

export function SettingsModal() {
  const open = useGame((s) => s.settingsOpen);
  const setOpen = useGame((s) => s.setSettingsOpen);
  const onClose = () => setOpen(false);
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', h, true);
    return () => window.removeEventListener('keydown', h, true);
  }, [open, setOpen]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="dp-modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            className="dp-settings"
            role="dialog"
            aria-modal="true"
            aria-label="设置"
            initial={{ y: 30, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 16, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <SettingsBody onClose={onClose} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SettingsBody({ onClose }: { onClose(): void }) {
  const [tab, setTab] = useState<Tab>('sound');
  const speed = useGame((s) => s.speed);
  const showThoughts = useGame((s) => s.showThoughts);
  const inGame = useGame((s) => s.screen === 'game' && !!s.game);
  const { setSpeed, setShowThoughts } = useGame.getState();
  const prefs = usePrefs();

  const audio = useAudioSettings();

  const [key, setKey] = useState(loadApiKey);
  const [llm, setLlm] = useState(loadLlmEnabled);
  const [note, setNote] = useState<string | null>(null);
  const flash = (t: string) => {
    setNote(t);
    window.setTimeout(() => setNote(null), 1800);
  };

  const muted = audio.muted;
  const channels = [
    { id: 'master', label: '总音量', value: audio.master },
    { id: 'sfx', label: '音效', value: audio.sfx },
    { id: 'ambient', label: '环境音（风声与风铃）', value: audio.ambient },
  ] as const;

  return (
    <>
      <header className="dp-set-head">
        <h2>设置</h2>
        <button type="button" className="dp-set-close" onClick={onClose} aria-label="关闭">
          ✕
        </button>
      </header>
      <div className="dp-set-layout">
        <nav className="dp-set-tabs" role="tablist">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? 'is-on' : ''} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </nav>
        <div className="dp-set-pane">
          <motion.div key={tab} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.18 }}>
              {tab === 'sound' && (
                <section>
                  <Row title="静音" desc="关闭全部音效与环境音">
                    <Switch label="静音" checked={muted} onChange={(v) => audio.setMuted(v)} />
                  </Row>
                  {channels.map((c) => (
                    <Row key={c.id} title={c.label}>
                      <Range label={c.label} value={c.value} disabled={muted} onChange={(v) => audio.setVolume({ [c.id]: v })} />
                    </Row>
                  ))}
                  <div className="dp-set-foot">
                    <span className="dp-muted">全部声音由 WebAudio 实时合成，环境音调到 0 即关闭。</span>
                    <button type="button" className="dp-btn dp-btn-ghost" onClick={() => playPreview()} disabled={muted}>
                      ♪ 试听
                    </button>
                  </div>
                </section>
              )}

              {tab === 'play' && (
                <section>
                  <Row title="游戏速度" desc="NPC 行动与动画的节奏倍率">
                    <div className="dp-seg" role="group" aria-label="游戏速度">
                      {SPEEDS.map((v) => (
                        <button key={v} type="button" className={speed === v ? 'is-on' : ''} onClick={() => setSpeed(v)}>
                          {v}×
                        </button>
                      ))}
                    </div>
                  </Row>
                  <Row title="思考气泡" desc="NPC 行动时显示它的决策理由，适合学习策略">
                    <Switch label="思考气泡" checked={showThoughts} onChange={setShowThoughts} />
                  </Row>
                </section>
              )}

              {tab === 'view' && (
                <section>
                  <Row title="减少动效" desc="关闭飞行、翻转、漂移等大幅动画；系统设置为减少动效时自动生效">
                    <Switch label="减少动效" checked={prefs.reducedMotion} onChange={(v) => prefs.set({ reducedMotion: v })} />
                  </Row>
                  <Row
                    title="新手引导"
                    desc={
                      prefs.tourDone || Object.keys(prefs.seenHints).length
                        ? '已看过桌面导览或部分情境提示。重置后下一次进入对局会重新展示。'
                        : '下一次进入对局时会展示桌面导览与情境提示。'
                    }
                  >
                    <button
                      type="button"
                      className="dp-btn"
                      onClick={() => {
                        prefs.resetGuides();
                        flash(inGame ? '已重置，导览马上开始' : '已重置引导');
                      }}
                    >
                      重置引导
                    </button>
                  </Row>
                  {note && <div className="dp-set-note">{note}</div>}
                </section>
              )}

              {tab === 'llm' && (
                <section>
                  <Row title="用 LLM 生成 NPC 台词" desc="需要 Anthropic API key；失败时自动回退到离线台词">
                    <Switch label="LLM 台词" checked={llm} onChange={setLlm} />
                  </Row>
                  <div className="dp-set-key">
                    <label htmlFor="dp-apikey" className="dp-set-title">
                      Anthropic API key
                    </label>
                    <input id="dp-apikey" type="password" autoComplete="off" spellCheck={false} placeholder="sk-ant-…" value={key} onChange={(e) => setKey(e.target.value)} />
                    <p className="dp-set-desc">key 只保存在本机浏览器的 localStorage，请求直接从浏览器发往 api.anthropic.com，不经过任何其他服务器。</p>
                  </div>
                  <div className="dp-set-foot">
                    {note ? <span className="dp-set-note">{note}</span> : <span />}
                    <span className="dp-set-btns">
                      <button
                        type="button"
                        className="dp-btn dp-btn-ghost"
                        onClick={() => {
                          setKey('');
                          setLlm(false);
                          saveApiKey('');
                          saveLlmEnabled(false);
                          flash('已清除 key');
                        }}
                      >
                        清除 key
                      </button>
                      <button
                        type="button"
                        className="dp-btn dp-btn-gold"
                        onClick={() => {
                          saveApiKey(key.trim());
                          saveLlmEnabled(llm && !!key.trim());
                          flash(llm && !key.trim() ? '未填 key，LLM 台词保持关闭' : '已保存');
                        }}
                      >
                        保存
                      </button>
                    </span>
                  </div>
                </section>
              )}
          </motion.div>
        </div>
      </div>
    </>
  );
}
