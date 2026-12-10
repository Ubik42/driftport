// 浮港议会美术共享调色板与工具。
import { useId } from 'react';
import type { Suit } from '../engine/types';

/** 夜色底与描线。 */
export const INK = {
  night: '#0a0f24',
  deep: '#121a3a',
  indigo: '#1b2654',
  mid: '#2a3a78',
  haze: '#3c4f94',
  line: '#070b1c',
} as const;

/** 金与铜。 */
export const GOLD = {
  base: '#d8b25c',
  light: '#f4dd98',
  dark: '#8c6a29',
  copper: '#b8703e',
  copperDark: '#7a4423',
} as const;

export const MIST = {
  light: '#e6ecf7',
  base: '#b9c4dc',
  dark: '#7c88a8',
} as const;

export const WINDOW_GLOW = '#ffd987';

export interface SuitPalette {
  base: string;
  light: string;
  dark: string;
  name: string;
  nameEn: string;
}

/** 五种建筑颜色：商埠金黄、风祠青绿、星学靛蓝、卫所赤红、奇观紫。 */
export const SUIT_COLORS: Record<Suit, SuitPalette> = {
  trade: { base: '#e8ab2c', light: '#fbd77a', dark: '#9a6510', name: '商埠', nameEn: 'Trade' },
  shrine: { base: '#2fb39a', light: '#8fe6cf', dark: '#14705f', name: '风祠', nameEn: 'Shrine' },
  academy: { base: '#5a73e6', light: '#a9b8ff', dark: '#2c3a99', name: '星学', nameEn: 'Academy' },
  guard: { base: '#d3463b', light: '#f59a86', dark: '#8a2119', name: '卫所', nameEn: 'Guard' },
  marvel: { base: '#a05ad8', light: '#d6aef5', dark: '#5f2b8f', name: '奇观', nameEn: 'Marvel' },
};

export const SUITS: Suit[] = ['trade', 'shrine', 'academy', 'guard', 'marvel'];

/** FNV-1a 32 位字符串哈希。 */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32 种子随机数，返回 [0,1)。 */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 生成 SVG 内可用于 url(#id) 的唯一前缀。 */
export function useSvgId(prefix: string): string {
  const raw = useId();
  return `${prefix}-${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

export type SizeProp = number | string;

export const SERIF_FONT = '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong","SimSun",serif';

/** 黄铜材质分级（桌面、卡框、星盘共用）。 */
export const BRASS = {
  hi: '#fbe7b0',
  light: '#f2d28a',
  base: '#c99a4b',
  mid: '#a77a34',
  dark: '#6e4c1c',
  deep: '#3e2a0e',
} as const;

/** 深胡桃木。 */
export const WOOD = {
  light: '#7a4a2c',
  base: '#4a2c1c',
  dark: '#2a170e',
  deep: '#160b06',
} as const;

/** 羊皮纸与墨。 */
export const PARCHMENT = {
  light: '#f7edd4',
  base: '#efe2c4',
  dark: '#d3bd8f',
  edge: '#a8875a',
  ink: '#2a1d12',
} as const;

/** 雾封紫。 */
export const FOG = {
  light: '#e4d6ff',
  base: '#a98ce0',
  mid: '#7b5cc4',
  dark: '#3e2a78',
} as const;

export const SANS_FONT = '"Noto Sans SC","Source Han Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif';
export const NUM_FONT = 'Georgia,"Times New Roman",serif';

/** 动画统一缓动。 */
export const EASE = 'cubic-bezier(.2,.8,.2,1)';

/** 黄铜线性渐变 stops（上亮下暗，带一条反光带）。 */
export function brassStops(): { offset: number; color: string }[] {
  return [
    { offset: 0, color: BRASS.hi },
    { offset: 0.18, color: BRASS.light },
    { offset: 0.45, color: BRASS.base },
    { offset: 0.62, color: BRASS.dark },
    { offset: 0.78, color: BRASS.mid },
    { offset: 1, color: BRASS.deep },
  ];
}
