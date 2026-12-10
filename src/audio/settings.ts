// 音量设置：独立 zustand store，持久化到 localStorage。菜单/设置界面通过 useAudioSettings() 读写。
import { create } from 'zustand';

export interface AudioVolumes {
  /** 总音量 0..1 */
  master: number;
  /** 音效音量 0..1 */
  sfx: number;
  /** 环境音音量 0..1（0 即关闭环境音） */
  ambient: number;
}

export interface AudioSettingsState extends AudioVolumes {
  muted: boolean;
  setVolume(p: Partial<AudioVolumes>): void;
  setMuted(muted: boolean): void;
  toggleMute(): void;
}

const KEY = 'driftport.audio.v1';
const DEFAULTS: AudioVolumes & { muted: boolean } = { master: 0.8, sfx: 0.8, ambient: 0.35, muted: false };

const clamp01 = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : d);

function load(): AudioVolumes & { muted: boolean } {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    const o = JSON.parse(raw) as Partial<AudioVolumes & { muted: boolean }>;
    return {
      master: clamp01(o.master, DEFAULTS.master),
      sfx: clamp01(o.sfx, DEFAULTS.sfx),
      ambient: clamp01(o.ambient, DEFAULTS.ambient),
      muted: typeof o.muted === 'boolean' ? o.muted : DEFAULTS.muted,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

/** 音量设置 hook：`const { master, sfx, ambient, muted, setVolume, setMuted, toggleMute } = useAudioSettings()`。 */
export const useAudioSettings = create<AudioSettingsState>((set) => ({
  ...load(),
  setVolume: (p) =>
    set((s) => ({
      master: clamp01(p.master, s.master),
      sfx: clamp01(p.sfx, s.sfx),
      ambient: clamp01(p.ambient, s.ambient),
    })),
  setMuted: (muted) => set({ muted }),
  toggleMute: () => set((s) => ({ muted: !s.muted })),
}));

useAudioSettings.subscribe((s) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ master: s.master, sfx: s.sfx, ambient: s.ambient, muted: s.muted }));
  } catch {
    /* 隐私模式等写入失败时忽略 */
  }
});
