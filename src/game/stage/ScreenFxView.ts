import { look } from '../../config/look.js';
import type { ScreenFx } from '../fx/FxSystem.js';
import { fading, type G } from './sprites.js';

/** 화면 전체에 걸리는 빛: 맞았을 때 붉어지는 가장자리와 하얀 번쩍임. */
export const drawScreenFx = (g: G, { edge, white }: ScreenFx, w: number, h: number): void => {
  const c = look.screen;
  const b = look.shakePx * 2;
  if (edge > 0) {
    const red = g.createRadialGradient(w / 2, h / 2, h * c.edgeFrom, w / 2, h / 2, h * c.edgeTo);
    red.addColorStop(0, fading(look.colors.danger));
    red.addColorStop(1, look.colors.danger);
    g.globalAlpha = c.edgeAlpha * edge;
    g.fillStyle = red;
    g.fillRect(-b, -b, w + b * 2, h + b * 2);
  }
  if (white > 0) {
    g.globalAlpha = white;
    g.fillStyle = '#ffffff';
    g.fillRect(-b, -b, w + b * 2, h + b * 2);
  }
  g.globalAlpha = 1;
};
