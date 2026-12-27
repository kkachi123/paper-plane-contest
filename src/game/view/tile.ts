import type { ThemeDef } from '../../config/types.js';
import type { Rect } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';

/** 칸 하나의 상태: 보고 있는지, 쓰고 있는지 */
export interface TileState {
  picked: boolean;
  worn: boolean;
}

/** 고르는 칸의 바탕. 아직 없는 것은 흐린 색이다. */
export const tileCard = (r: Renderer, t: ThemeDef, c: Rect, radius: number, owned: boolean, picked: boolean): void =>
  r.roundRect(c.x, c.y, c.w, c.h, radius, owned ? t.white : t.empty, picked ? t.coral : t.navy, picked ? 5 : 3);

/** 새로 얻은 것이 있다는 점. */
export const newDot = (r: Renderer, t: ThemeDef, c: Rect): void => r.circle(c.x + c.w - 5, c.y + 5, 6, t.coral, t.navy, 2.5);

/** 지금 쓰고 있다는 표시. */
export const wornMark = (r: Renderer, t: ThemeDef, c: Rect): void => {
  const x = c.x + c.w - 13;
  const y = c.y + 13;
  r.circle(x, y, 9, t.gold, t.navy, 2.5);
  const g = r.ctx;
  g.strokeStyle = t.navy;
  g.lineWidth = 2.6;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(x - 4, y);
  g.lineTo(x - 1, y + 3.4);
  g.lineTo(x + 4.2, y - 3.2);
  g.stroke();
};
