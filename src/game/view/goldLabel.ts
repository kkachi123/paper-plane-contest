import type { LayoutDef } from '../../config/layout.js';
import type { ThemeDef } from '../../config/types.js';
import type { Renderer } from '../../core/Renderer.js';
import { label } from './label.js';

const amountText = (amount: number): string => amount.toLocaleString('ko-KR');

/** 동전 그림과 금액을 합친 너비. */
export const coinWidth = (r: Renderer, L: LayoutDef, amount: number, size: number): number => size * L.coin.ratio * 2 + L.coin.gap + r.measure(amountText(amount), size);

/** 동전을 그리고 숫자가 시작될 x를 돌려준다. */
const coin = (r: Renderer, t: ThemeDef, L: LayoutDef, left: number, y: number, size: number, pop = 0): number => {
  const radius = size * L.coin.ratio;
  r.circle(left + radius, y - size * 0.34, radius * (1 + L.coin.pop * pop), t.gold, t.navy, 2.5);
  return left + radius * 2 + L.coin.gap;
};

/** 풍경 위에 적는 동전과 금액(테두리 글자). x는 정렬 기준점, y는 글자 밑줄. pop은 골드가 들어와 동전이 튀는 정도(0~1). */
export const goldLabel = (r: Renderer, t: ThemeDef, L: LayoutDef, amount: number, x: number, y: number, size: number, align: 'center' | 'right' = 'center', pop = 0): void => {
  const total = coinWidth(r, L, amount, size);
  const left = align === 'right' ? x - total : x - total / 2;
  label(r, t, amountText(amount), coin(r, t, L, left, y, size, pop), y, size, { align: 'left' });
};

/** 카드 위에 적는 동전과 값(테두리 없는 글자). x는 왼쪽 끝. */
export const priceTag = (r: Renderer, t: ThemeDef, L: LayoutDef, amount: number, x: number, y: number, size: number, color: string): void =>
  r.text(amountText(amount), coin(r, t, L, x, y, size), y, { size, color });
