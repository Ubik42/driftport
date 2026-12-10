import { useState } from 'react';
import { loadApiKey, loadLlmEnabled, saveApiKey, saveLlmEnabled } from '../adapters/llm';
import { SPEEDS } from '../labels';
import { useGame } from '../store';
import { Modal } from './Modal';

export function SettingsModal() {
  const open = useGame((s) => s.settingsOpen);
  const speed = useGame((s) => s.speed);
  const showThoughts = useGame((s) => s.showThoughts);
  const { setSettingsOpen, setSpeed, setShowThoughts } = useGame.getState();
  const [key, setKey] = useState(loadApiKey);
  const [llm, setLlm] = useState(loadLlmEnabled);
  const [saved, setSaved] = useState(false);

  const save = () => {
    saveApiKey(key.trim());
    saveLlmEnabled(llm && !!key.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <Modal open={open} title="设置" onClose={() => setSettingsOpen(false)}>
      <div className="settings">
        <div className="field">
          <label>AI 节奏</label>
          <div className="seg-group">
            {SPEEDS.map((v) => (
              <button key={v} type="button" className={`seg${speed === v ? ' is-on' : ''}`} onClick={() => setSpeed(v)}>
                {v}x
              </button>
            ))}
          </div>
        </div>
        <label className="toggle">
          <input type="checkbox" checked={showThoughts} onChange={(e) => setShowThoughts(e.target.checked)} />
          显示 AI 思考气泡（决策理由）
        </label>
        <hr />
        <div className="field">
          <label htmlFor="apikey">Anthropic API key（可选，启用 LLM 台词）</label>
          <input id="apikey" type="password" autoComplete="off" placeholder="sk-ant-…" value={key} onChange={(e) => setKey(e.target.value)} />
          <p className="muted small">key 只保存在本机浏览器的 localStorage，请求直接从浏览器发往 api.anthropic.com。失败时自动回退到离线台词。</p>
        </div>
        <label className="toggle">
          <input type="checkbox" checked={llm} onChange={(e) => setLlm(e.target.checked)} />
          用 LLM 生成 NPC 台词
        </label>
        <div className="modal-actions">
          {saved && <span className="muted">已保存</span>}
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setKey('');
              saveApiKey('');
              saveLlmEnabled(false);
              setLlm(false);
            }}
          >
            清除 key
          </button>
          <button type="button" className="btn btn-gold" onClick={save}>
            保存
          </button>
        </div>
      </div>
    </Modal>
  );
}
