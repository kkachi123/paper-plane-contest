import type { G } from '../sprites.js';
import { sprite, type Sprite } from '../sprites.js';

/** 테두리 대신 두르는 얇은 빛. 굵기(spread의 배수)와 진하기. 넓게 번지면 탁해 보여 가까이만 두른다 */
const SOFT = [[1, 0.16], [0.5, 0.5]] as const;

/** 반지름 r짜리 그림 한 장. 칸은 1이 반지름이고, reach는 그림이 차지하는 넓이(반지름의 배수)다. */
export const still = (id: string, r: number, reach: number, draw: (g: G) => void): Sprite =>
  sprite(`figure:${id}:${r}`, r * reach * 2, (g) => {
    g.scale(r, r);
    draw(g);
  });

/** 지금 그리던 길을 따라 color가 spread만큼 얇게 번진다. 밝은 땅에서도 모양이 드러난다. */
export const soften = (g: G, color: string, spread: number): void => {
  g.save();
  g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = color;
  for (const [width, alpha] of SOFT) {
    g.lineWidth = spread * width;
    g.globalAlpha = alpha;
    g.stroke();
  }
  g.restore();
};
