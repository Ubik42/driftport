import type { Rng } from './types.ts';

/** mulberry32 闭包随机数。 */
export function makeRng(seed: number): Rng {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randInt(rng: Rng, n: number): number {
  return Math.floor(rng() * n);
}

export function pick<T>(rng: Rng, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

/** 按权重抽样，返回下标。权重全为 0 时均匀抽取。 */
export function weightedIndex(rng: Rng, weights: readonly number[]): number {
  let sum = 0;
  for (const w of weights) sum += Math.max(0, w);
  if (sum <= 0) return Math.floor(rng() * weights.length);
  let r = rng() * sum;
  for (let i = 0; i < weights.length; i++) {
    r -= Math.max(0, weights[i]);
    if (r <= 0) return i;
  }
  return weights.length - 1;
}

/** 以温度 temp 做 softmax 抽样。temp<=0 时取最大值。 */
export function softmaxPick(rng: Rng, scores: readonly number[], temp: number): number {
  if (temp <= 1e-6) {
    let best = 0;
    for (let i = 1; i < scores.length; i++) if (scores[i] > scores[best]) best = i;
    return best;
  }
  const m = Math.max(...scores);
  return weightedIndex(
    rng,
    scores.map((s) => Math.exp((s - m) / temp)),
  );
}
