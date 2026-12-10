// WebAudio 底层：AudioContext 生命周期、总线（master → sfx / ambient）、噪声缓冲。
// AudioContext 只在首次用户交互（pointerdown / keydown）后创建，符合浏览器自动播放策略。
import { useAudioSettings } from './settings';

export interface Bus {
  ctx: AudioContext;
  sfx: GainNode;
  ambient: GainNode;
}

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let sfxBus: GainNode | null = null;
let ambBus: GainNode | null = null;
let noise: AudioBuffer | null = null;
const unlockListeners = new Set<() => void>();

function applyVolumes() {
  if (!ctx || !master || !sfxBus || !ambBus) return;
  const s = useAudioSettings.getState();
  const t = ctx.currentTime;
  // 感知音量近似：平方曲线让滑块低段更细腻
  master.gain.setTargetAtTime(s.muted ? 0 : s.master * s.master, t, 0.03);
  sfxBus.gain.setTargetAtTime(s.sfx * s.sfx, t, 0.03);
  ambBus.gain.setTargetAtTime(s.ambient * s.ambient, t, 0.08);
}

useAudioSettings.subscribe(applyVolumes);

/** 创建或恢复 AudioContext。必须在用户手势回调中首次调用。 */
export function unlockAudio(): void {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      ctx = new AC({ latencyHint: 'interactive' });
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 10;
      comp.ratio.value = 4;
      comp.attack.value = 0.004;
      comp.release.value = 0.2;
      master = ctx.createGain();
      sfxBus = ctx.createGain();
      ambBus = ctx.createGain();
      sfxBus.connect(master);
      ambBus.connect(master);
      master.connect(comp);
      comp.connect(ctx.destination);
      master.gain.value = 0;
      applyVolumes();
      for (const f of unlockListeners) f();
    }
    if (ctx.state === 'suspended') void ctx.resume();
  } catch (e) {
    console.warn('[audio] 无法启动 AudioContext', e);
  }
}

/** 已解锁且运行中时返回总线，否则 null（调用方据此静默跳过）。 */
export function getBus(): Bus | null {
  if (!ctx || !sfxBus || !ambBus || ctx.state !== 'running') return null;
  return { ctx, sfx: sfxBus, ambient: ambBus };
}

export function onUnlock(f: () => void): void {
  unlockListeners.add(f);
  if (ctx) f();
}

/** 2 秒白噪声，所有噪声类音效共用。 */
export function noiseBuffer(c: AudioContext): AudioBuffer {
  if (noise && noise.sampleRate === c.sampleRate) return noise;
  const len = Math.floor(c.sampleRate * 2);
  const b = c.createBuffer(1, len, c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  noise = b;
  return b;
}

let installed = false;
/** 安装首次交互解锁监听（幂等）。 */
export function installUnlock(): void {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  const h = () => unlockAudio();
  window.addEventListener('pointerdown', h, { capture: true });
  window.addEventListener('keydown', h, { capture: true });
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) void ctx.suspend();
    else void ctx.resume();
  });
}
