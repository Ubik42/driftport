// 音频公开 API。
//
//   import { audio, useAudioSettings } from '../audio';
//   audio.play('coin', { pan: -0.3, volume: 0.8, delay: 0.1 });
//   audio.setVolume(master, sfx, ambient);   // 0..1，持久化
//   audio.mute(true) / audio.toggleMute();
//   const { master, sfx, ambient, muted, setVolume, setMuted, toggleMute } = useAudioSettings();
//
// AudioContext 在首次 pointerdown/keydown 后自动创建；之前的 play 调用静默丢弃。
import { setAmbientActive } from './ambient';
import { getBus, installUnlock, unlockAudio } from './engine';
import { useAudioSettings } from './settings';
import { APPROX_LEN, MIN_GAP, SYNTH, type SoundName } from './sfx';

export { useAudioSettings } from './settings';
export type { AudioSettingsState, AudioVolumes } from './settings';
export type { SoundName } from './sfx';

export interface PlayOptions {
  /** 相对力度 0..1+，默认 1 */
  volume?: number;
  /** 声像 -1..1 */
  pan?: number;
  /** 延迟秒数 */
  delay?: number;
}

const lastAt = new Map<SoundName, number>();
const live: number[] = []; // 各发声结束时间
const MAX_VOICES = 28;

function play(name: SoundName, opts: PlayOptions = {}): void {
  const b = getBus();
  if (!b || useAudioSettings.getState().muted) return;
  const c = b.ctx;
  const t = c.currentTime + 0.01 + Math.max(0, opts.delay ?? 0);
  const gap = MIN_GAP[name] ?? 0;
  const prev = lastAt.get(name) ?? -1;
  if (gap && Math.abs(t - prev) < gap) return;
  // 回收已结束的发声
  for (let i = live.length - 1; i >= 0; i--) if (live[i] < c.currentTime) live.splice(i, 1);
  if (live.length >= MAX_VOICES && name !== 'turnAlert' && name !== 'fanfare') return;
  lastAt.set(name, t);
  live.push(t + (APPROX_LEN[name] ?? 0.4));
  try {
    let out: AudioNode = b.sfx;
    if (opts.pan) {
      const p = c.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, opts.pan));
      p.connect(b.sfx);
      out = p;
    }
    SYNTH[name]({ ctx: c, out, t, v: Math.max(0, opts.volume ?? 1) });
  } catch (e) {
    console.warn('[audio] 合成失败', name, e);
  }
}

/** 屏幕 x 坐标 → 声像（中央 0，两侧 ±0.6）。 */
export function panForX(x: number): number {
  if (typeof window === 'undefined' || !window.innerWidth) return 0;
  return Math.max(-0.6, Math.min(0.6, (x / window.innerWidth) * 1.2 - 0.6));
}

let uiInstalled = false;
/** 全局按钮点击/悬停音（事件委托，所有 button/.btn/[role=button]）。幂等。 */
function installUiSounds(): void {
  if (uiInstalled || typeof window === 'undefined') return;
  uiInstalled = true;
  const SEL = 'button, [role="button"], .btn, input[type="checkbox"], input[type="radio"], select, summary';
  const target = (e: Event): Element | null => {
    const el = (e.target as Element | null)?.closest?.(SEL) ?? null;
    if (!el || (el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true' || el.closest('[data-no-ui-sound]')) return null;
    return el;
  };
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (target(e)) play('uiClick');
    },
    { capture: true },
  );
  window.addEventListener(
    'pointerover',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      const el = target(e);
      if (!el) return;
      const from = (e.relatedTarget as Node | null) ?? null;
      if (from && el.contains(from)) return;
      play('uiHover');
    },
    { capture: true },
  );
}

installUnlock();
installUiSounds();

export const audio = {
  play,
  /** 设置音量（0..1），会持久化到 localStorage。 */
  setVolume(master: number, sfx: number, ambient: number) {
    useAudioSettings.getState().setVolume({ master, sfx, ambient });
  },
  mute(on = true) {
    useAudioSettings.getState().setMuted(on);
  },
  toggleMute() {
    useAudioSettings.getState().toggleMute();
  },
  /** 手动解锁（通常无需调用：首次交互会自动解锁）。 */
  unlock: unlockAudio,
  /** 开关环境音循环（对局界面挂载时 FxLayer 调用）。 */
  setAmbientActive,
  getSettings: () => useAudioSettings.getState(),
};

// ---- 兼容 src/ui/audioBridge.ts 的命名导出 ----

/** 当前音量设置（纯数据）。 */
export function getAudioSettings(): { master: number; sfx: number; ambient: number; muted: boolean } {
  const s = useAudioSettings.getState();
  return { master: s.master, sfx: s.sfx, ambient: s.ambient, muted: s.muted };
}

/** 部分更新音量/静音。 */
export function setAudioSettings(p: Partial<{ master: number; sfx: number; ambient: number; muted: boolean }>): void {
  const s = useAudioSettings.getState();
  s.setVolume(p);
  if (typeof p.muted === 'boolean') s.setMuted(p.muted);
}

/** 设置界面"试听"。 */
export function playPreview(): void {
  unlockAudio();
  setTimeout(() => play('chime'), 30);
}

export { play };
