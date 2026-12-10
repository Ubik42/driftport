// DOM 锚点查询（见 docs/ART_DIRECTION.md 第 6 节）。锚点缺失时返回 null，由调用方降级。
export interface Pt {
  x: number;
  y: number;
}

export interface Box {
  x: number; // 中心
  y: number;
  w: number;
  h: number;
  left: number;
  top: number;
  right: number;
  bottom: number;
}

function visible(r: DOMRect) {
  return r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth;
}

export function boxOf(el: Element | null): Box | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (!visible(r)) return null;
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, left: r.left, top: r.top, right: r.right, bottom: r.bottom };
}

/** 依次尝试多个锚点名，返回第一个可见的。 */
export function anchor(...names: string[]): Box | null {
  for (const n of names) {
    const b = boxOf(document.querySelector(`[data-anchor="${n}"]`));
    if (b) return b;
  }
  return null;
}

/** 按卡牌 uid 查询（布局可选提供 data-uid）。 */
export function cardBox(uid: number): Box | null {
  return boxOf(document.querySelector(`[data-uid="${uid}"]`));
}

export function screenCenter(): Box {
  const x = window.innerWidth / 2;
  const y = window.innerHeight / 2;
  return { x, y, w: 0, h: 0, left: x, top: y, right: x, bottom: y };
}

/** 玩家相关锚点的逐级回退：gold → seat 等。旧版 data-seat 也作为最后回退。 */
export function seatBox(p: number): Box | null {
  return anchor(`seat-${p}`) ?? boxOf(document.querySelector(`[data-seat="${p}"]`));
}
export function goldBox(p: number): Box | null {
  return anchor(`gold-${p}`) ?? seatBox(p);
}
export function handBox(p: number): Box | null {
  return anchor(`hand-${p}`) ?? seatBox(p);
}
export function cityBox(p: number): Box | null {
  return anchor(`city-${p}`) ?? seatBox(p);
}
export function clockBox(role: string): Box | null {
  return anchor(`clock-${role}`) ?? boxOf(document.querySelector(`[data-role-slot="${role}"]`));
}
export function bankBox(): Box | null {
  return anchor('bank');
}
export function deckBox(): Box | null {
  return anchor('deck', 'bank');
}
export function discardBox(): Box | null {
  return anchor('discard', 'deck', 'bank');
}
