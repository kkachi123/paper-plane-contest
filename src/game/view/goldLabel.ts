import type { LayoutDef } from '../../config/layout.js';
import type { ThemeDef } from '../../config/types.js';
import type { Renderer } from '../../core/Renderer.js';
import { label } from './label.js';

/** 동전 그림과 금액. x는 정렬 기준점, y는 글자 밑줄. */
export const goldLabel = (r: Renderer, t: ThemeDef, L: LayoutDef, amount: number, x: number, y: number, size: number, align: 'center' | 'right' = 'center'): void => {
  const str = amount.toLocaleString('ko-KR');
  const coin = size * L.coin.ratio;
  const textW = r.measure(str, size);
  const total = coin * 2 + L.coin.gap + textW;
  const left = align === 'right' ? x - total : x - total / 2;
  r.circle(left + coin, y - size * 0.34, coin, t.gold, t.navy, 2.5);
  label(r, t, str, left + coin * 2 + L.coin.gap, y, size, { align: 'left' });
};
