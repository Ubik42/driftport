// 环境音：带通噪声风声（滤波频率与声像缓慢漂移）+ 随机远处风铃。
import { getBus, noiseBuffer, onUnlock, type Bus } from './engine';
import { useAudioSettings } from './settings';

let wanted = false;
let nodes: { stop: () => void } | null = null;
let chimeTimer: ReturnType<typeof setTimeout> | null = null;

function startWind(b: Bus) {
  const c = b.ctx;
  const out = c.createGain();
  out.gain.setValueAtTime(0.0001, c.currentTime);
  out.gain.linearRampToValueAtTime(0.5, c.currentTime + 2.5);
  out.connect(b.ambient);

  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c);
  src.loop = true;
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 420;
  bp.Q.value = 0.9;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1400;
  const pan = c.createStereoPanner();
  const amp = c.createGain();
  amp.gain.value = 0.35;
  src.connect(bp).connect(lp).connect(amp).connect(pan).connect(out);

  // 缓慢 LFO：滤波频率、音量、声像
  const lfo = (freq: number, depth: number, target: AudioParam) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.value = freq;
    g.gain.value = depth;
    o.connect(g).connect(target);
    o.start();
    return o;
  };
  const l1 = lfo(0.07, 220, bp.frequency);
  const l2 = lfo(0.11, 0.15, amp.gain);
  const l3 = lfo(0.043, 0.6, pan.pan);
  const l4 = lfo(0.19, 90, bp.frequency);
  src.start();
  return {
    stop() {
      const t = c.currentTime;
      out.gain.cancelScheduledValues(t);
      out.gain.setValueAtTime(out.gain.value, t);
      out.gain.linearRampToValueAtTime(0.0001, t + 1.2);
      setTimeout(() => {
        try {
          [src, l1, l2, l3, l4].forEach((n) => n.stop());
          out.disconnect();
        } catch {
          /* 已停止 */
        }
      }, 1400);
    },
  };
}

function farChime() {
  const b = getBus();
  if (!b) return;
  const c = b.ctx;
  const t = c.currentTime + 0.05;
  const pan = c.createStereoPanner();
  pan.pan.value = Math.random() * 1.6 - 0.8;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 2400;
  pan.connect(lp).connect(b.ambient);
  const scale = [1047, 1175, 1319, 1568, 1760, 2093];
  const n = 1 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) {
    const f = scale[Math.floor(Math.random() * scale.length)];
    const tt = t + i * (0.15 + Math.random() * 0.25);
    [1, 2.76].forEach((r, k) => {
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, tt);
      g.gain.linearRampToValueAtTime((k ? 0.012 : 0.03) * (0.6 + Math.random() * 0.4), tt + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, tt + 2.4);
      g.connect(pan);
      const o = c.createOscillator();
      o.frequency.value = f * r;
      o.connect(g);
      o.start(tt);
      o.stop(tt + 2.5);
    });
  }
}

function scheduleChime() {
  if (chimeTimer) clearTimeout(chimeTimer);
  chimeTimer = setTimeout(() => {
    if (!nodes) return;
    farChime();
    scheduleChime();
  }, 6000 + Math.random() * 9000);
}

function sync() {
  const b = getBus();
  const on = wanted && useAudioSettings.getState().ambient > 0;
  if (on && b && !nodes) {
    nodes = startWind(b);
    scheduleChime();
  } else if ((!on || !b) && nodes) {
    nodes.stop();
    nodes = null;
    if (chimeTimer) clearTimeout(chimeTimer);
    chimeTimer = null;
  }
}

/** 对局界面挂载时开启，卸载时关闭。实际是否出声还取决于 ambient 音量与是否已解锁。 */
export function setAmbientActive(on: boolean): void {
  wanted = on;
  sync();
}

onUnlock(() => setTimeout(sync, 50));
useAudioSettings.subscribe(sync);
