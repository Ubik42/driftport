// 程序化合成音效。每个函数在给定时间 t 把一个短音写入输出节点 out。
import { noiseBuffer } from './engine';

export type SoundName =
  | 'coin'
  | 'cardFlip'
  | 'cardSlide'
  | 'build'
  | 'buildBig'
  | 'chime'
  | 'fog'
  | 'seize'
  | 'fanfare'
  | 'uiClick'
  | 'uiHover'
  | 'turnAlert'
  | 'stamp'
  | 'key'
  | 'tick'
  | 'round'
  | 'finale';

export interface Voice {
  ctx: AudioContext;
  out: AudioNode;
  t: number;
  /** 0..1 力度 */
  v: number;
}

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** 指数衰减包络：attack 线性上升，之后指数衰减到近 0。 */
function envGain(c: AudioContext, out: AudioNode, t: number, peak: number, attack: number, decay: number): GainNode {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  g.connect(out);
  return g;
}

function osc(c: AudioContext, type: OscillatorType, freq: number, t: number, dur: number, dest: AudioNode): OscillatorNode {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.connect(dest);
  o.start(t);
  o.stop(t + dur + 0.05);
  return o;
}

function noiseSrc(c: AudioContext, t: number, dur: number, dest: AudioNode): AudioBufferSourceNode {
  const s = c.createBufferSource();
  s.buffer = noiseBuffer(c);
  s.loop = true;
  s.connect(dest);
  const off = Math.random() * 1.5;
  s.start(t, off);
  s.stop(t + dur + 0.05);
  return s;
}

function filter(c: AudioContext, type: BiquadFilterType, freq: number, q: number, dest: AudioNode): BiquadFilterNode {
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  f.connect(dest);
  return f;
}

/** 钟/铃：非谐波分音叠加。 */
function bell(c: AudioContext, out: AudioNode, t: number, f: number, peak: number, decay: number) {
  const ratios = [1, 2.76, 5.4, 8.93];
  const amps = [1, 0.45, 0.22, 0.08];
  ratios.forEach((r, i) => {
    const g = envGain(c, out, t, peak * amps[i], 0.004, decay / (1 + i * 0.7));
    osc(c, 'sine', f * r, t, decay, g);
  });
}

function coin({ ctx: c, out, t, v }: Voice) {
  const base = rnd(2300, 3300);
  for (let k = 0; k < 2; k++) {
    const tt = t + k * rnd(0.035, 0.07);
    const f = base * (k ? rnd(1.05, 1.22) : 1);
    const g = envGain(c, out, tt, 0.16 * v * (k ? 0.7 : 1), 0.002, rnd(0.18, 0.3));
    osc(c, 'sine', f, tt, 0.35, g);
    const g2 = envGain(c, out, tt, 0.06 * v, 0.002, 0.12);
    osc(c, 'sine', f * 2.31, tt, 0.2, g2);
  }
  // 撞击的金属噪声
  const g = envGain(c, out, t, 0.05 * v, 0.001, 0.03);
  noiseSrc(c, t, 0.05, filter(c, 'highpass', 6000, 0.7, g));
}

function cardFlip({ ctx: c, out, t, v }: Voice) {
  const g = envGain(c, out, t, 0.3 * v, 0.003, 0.07);
  noiseSrc(c, t, 0.1, filter(c, 'bandpass', rnd(2200, 3200), 1.2, g));
  const g2 = envGain(c, out, t + 0.05, 0.12 * v, 0.002, 0.05);
  noiseSrc(c, t + 0.05, 0.08, filter(c, 'bandpass', rnd(1400, 1900), 1.5, g2));
}

function cardSlide({ ctx: c, out, t, v }: Voice) {
  const dur = rnd(0.16, 0.22);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.22 * v, t + dur * 0.4);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(out);
  const f = filter(c, 'bandpass', 900, 0.9, g);
  f.frequency.setValueAtTime(rnd(700, 900), t);
  f.frequency.exponentialRampToValueAtTime(rnd(2600, 3400), t + dur);
  noiseSrc(c, t, dur, f);
}

function build({ ctx: c, out, t, v }: Voice, big = false) {
  // 低频落地：正弦下滑
  const g = envGain(c, out, t, 0.5 * v, 0.003, big ? 0.5 : 0.3);
  const o = osc(c, 'sine', big ? 140 : 170, t, 0.6, g);
  o.frequency.exponentialRampToValueAtTime(big ? 42 : 55, t + 0.25);
  // 木头敲击
  const g2 = envGain(c, out, t, 0.22 * v, 0.001, 0.09);
  osc(c, 'triangle', rnd(220, 260), t, 0.12, g2);
  // 尘土
  const g3 = envGain(c, out, t + 0.01, 0.16 * v, 0.01, big ? 0.45 : 0.25);
  noiseSrc(c, t, 0.5, filter(c, 'lowpass', big ? 700 : 500, 0.6, g3));
  if (big) {
    // 金光闪烁
    [0, 0.07, 0.14, 0.21].forEach((d, i) => bell(c, out, t + 0.08 + d, [1568, 1976, 2349, 3136][i], 0.05 * v, 0.7));
  }
}

function chime({ ctx: c, out, t, v }: Voice) {
  // 五声音阶风铃琶音
  const scale = [784, 880, 1047, 1175, 1319, 1568];
  const start = Math.floor(rnd(0, 3));
  for (let i = 0; i < 3; i++) bell(c, out, t + i * rnd(0.07, 0.11), scale[start + i] * rnd(0.995, 1.005), 0.09 * v, 1.6);
}

function fog({ ctx: c, out, t, v }: Voice) {
  const dur = 1.4;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.32 * v, t + 0.45);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(out);
  const f = filter(c, 'lowpass', 300, 2, g);
  f.frequency.setValueAtTime(220, t);
  f.frequency.linearRampToValueAtTime(700, t + 0.5);
  f.frequency.linearRampToValueAtTime(260, t + dur);
  noiseSrc(c, t, dur, f);
  const g2 = envGain(c, out, t, 0.18 * v, 0.4, 1.0);
  const o = osc(c, 'sine', 73, t, dur, g2);
  const lfo = c.createOscillator();
  const lg = c.createGain();
  lfo.frequency.value = 5;
  lg.gain.value = 4;
  lfo.connect(lg).connect(o.frequency);
  lfo.start(t);
  lfo.stop(t + dur);
}

function seize({ ctx: c, out, t, v }: Voice) {
  // 冲击
  const g = envGain(c, out, t, 0.45 * v, 0.002, 0.22);
  const o = osc(c, 'sine', 120, t, 0.3, g);
  o.frequency.exponentialRampToValueAtTime(40, t + 0.2);
  // 碎裂：多段高通噪声 + 随机高频碎片
  const g2 = envGain(c, out, t, 0.3 * v, 0.001, 0.18);
  noiseSrc(c, t, 0.25, filter(c, 'highpass', 2500, 0.8, g2));
  for (let i = 0; i < 6; i++) {
    const tt = t + 0.03 + Math.random() * 0.22;
    const gg = envGain(c, out, tt, 0.06 * v, 0.001, rnd(0.04, 0.09));
    osc(c, 'square', rnd(1800, 5200), tt, 0.1, filter(c, 'bandpass', rnd(3000, 6000), 4, gg));
  }
}

function fanfare({ ctx: c, out, t, v }: Voice) {
  // 铜管感：锯齿波过低通，C 大三和弦琶音 + 终止和弦
  const notes = [523.25, 659.25, 783.99];
  const brass = (f: number, tt: number, dur: number, peak: number) => {
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, tt);
    g.gain.linearRampToValueAtTime(peak, tt + 0.04);
    g.gain.setTargetAtTime(peak * 0.6, tt + 0.05, 0.1);
    g.gain.exponentialRampToValueAtTime(0.0001, tt + dur);
    g.connect(out);
    const lp = filter(c, 'lowpass', 1200, 1, g);
    lp.frequency.setValueAtTime(600, tt);
    lp.frequency.linearRampToValueAtTime(2600, tt + 0.08);
    lp.frequency.setTargetAtTime(1200, tt + 0.1, 0.2);
    osc(c, 'sawtooth', f, tt, dur, lp);
    osc(c, 'sawtooth', f * 1.004, tt, dur, lp);
  };
  notes.forEach((f, i) => brass(f, t + i * 0.12, 0.3, 0.09 * v));
  [523.25, 659.25, 783.99, 1046.5].forEach((f) => brass(f, t + 0.38, 1.1, 0.07 * v));
  [0, 0.1, 0.2].forEach((d, i) => bell(c, out, t + 0.4 + d, [2093, 2637, 3136][i], 0.04 * v, 1.2));
}

function uiClick({ ctx: c, out, t, v }: Voice) {
  const g = envGain(c, out, t, 0.08 * v, 0.001, 0.035);
  const o = osc(c, 'sine', 1400, t, 0.05, g);
  o.frequency.exponentialRampToValueAtTime(900, t + 0.04);
  const g2 = envGain(c, out, t, 0.04 * v, 0.001, 0.015);
  noiseSrc(c, t, 0.02, filter(c, 'bandpass', 4000, 1, g2));
}

function uiHover({ ctx: c, out, t, v }: Voice) {
  const g = envGain(c, out, t, 0.025 * v, 0.003, 0.05);
  osc(c, 'sine', rnd(2500, 2700), t, 0.07, g);
}

function turnAlert({ ctx: c, out, t, v }: Voice) {
  bell(c, out, t, 1318.5, 0.13 * v, 1.0);
  bell(c, out, t + 0.16, 987.8, 0.12 * v, 1.3);
}

function stamp({ ctx: c, out, t, v }: Voice) {
  const g = envGain(c, out, t, 0.4 * v, 0.002, 0.14);
  const o = osc(c, 'sine', 220, t, 0.2, g);
  o.frequency.exponentialRampToValueAtTime(80, t + 0.12);
  const g2 = envGain(c, out, t, 0.18 * v, 0.001, 0.06);
  noiseSrc(c, t, 0.08, filter(c, 'bandpass', 1200, 0.8, g2));
}

function key({ ctx: c, out, t, v }: Voice) {
  for (let i = 0; i < 3; i++) {
    const tt = t + i * 0.06;
    const g = envGain(c, out, tt, 0.11 * v, 0.001, 0.15);
    osc(c, 'triangle', rnd(3200, 4200), tt, 0.2, filter(c, 'highpass', 2000, 1, g));
  }
  bell(c, out, t + 0.2, 1760, 0.05 * v, 0.8);
}

function tick({ ctx: c, out, t, v }: Voice) {
  const g = envGain(c, out, t, 0.12 * v, 0.001, 0.05);
  osc(c, 'triangle', 420, t, 0.08, filter(c, 'lowpass', 1200, 1, g));
}

function round({ ctx: c, out, t, v }: Voice) {
  // 远处钟鸣：低频钟
  bell(c, out, t, 392, 0.16 * v, 2.6);
  bell(c, out, t + 0.02, 196, 0.1 * v, 2.8);
}

function finale({ ctx: c, out, t, v }: Voice) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.1 * v, t + 0.8);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 3);
  g.connect(out);
  const lp = filter(c, 'lowpass', 1800, 0.7, g);
  [261.63, 329.63, 392, 523.25, 659.25].forEach((f) => {
    osc(c, 'sawtooth', f, t, 3, lp);
    osc(c, 'triangle', f * 1.003, t, 3, lp);
  });
  [0, 0.2, 0.4, 0.6].forEach((d, i) => bell(c, out, t + 0.3 + d, [1568, 2093, 2637, 3136][i], 0.05 * v, 2));
}

export const SYNTH: Record<SoundName, (p: Voice) => void> = {
  coin,
  cardFlip,
  cardSlide,
  build: (p) => build(p, false),
  buildBig: (p) => build(p, true),
  chime,
  fog,
  seize,
  fanfare,
  uiClick,
  uiHover,
  turnAlert,
  stamp,
  key,
  tick,
  round,
  finale,
};

/** 同名音效的最小间隔（秒），避免叠成噪声墙。 */
export const MIN_GAP: Partial<Record<SoundName, number>> = {
  coin: 0.03,
  cardSlide: 0.05,
  cardFlip: 0.05,
  uiHover: 0.06,
  uiClick: 0.03,
  chime: 0.2,
  fog: 0.4,
};

/** 一次性音效的大致时长（秒），用于并发计数。 */
export const APPROX_LEN: Partial<Record<SoundName, number>> = {
  chime: 1.8,
  fog: 1.4,
  fanfare: 1.6,
  round: 2.8,
  finale: 3,
  buildBig: 1,
  turnAlert: 1.4,
};
