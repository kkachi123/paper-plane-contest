import { look } from '../../config/look.js';
import type { Actor } from './StageFrame.js';
import { planeSprite } from './PlaneView.js';
import { halo, stamp, TAU, type G } from './sprites.js';

/** 번짐 그림의 반지름. 필요한 크기로 늘려 쓴다 */
const GLOW = 24;

/** 주인공 둘레를 도는 종이비행기들. 뒤쪽 절반은 주인공보다 먼저, 앞쪽 절반은 나중에 그린다. */
export const drawSwarm = (g: G, a: Actor, power: number, time: number, side: 'back' | 'front'): void => {
  const c = look.swarm;
  const y = a.y - a.size * c.up;
  if (side === 'back') stamp(g, halo(c.glow.color, GLOW), a.x, y, (a.size * c.glow.size) / GLOW, c.glow.alpha * power);
  for (let i = 0; i < c.papers.length; i++) {
    const turn = (i / c.papers.length) * TAU + time * c.speed;
    const depth = Math.sin(turn);
    if (depth < 0 !== (side === 'back')) continue;
    const near = 1 + depth * c.depth;
    g.save();
    g.translate(a.x + Math.cos(turn) * a.size * c.rx, y + depth * a.size * c.ry);
    // 비행기 그림은 위를 보고 있으니 나아가는 쪽으로 돌린다
    g.rotate(Math.atan2(Math.cos(turn) * c.ry, -Math.sin(turn) * c.rx) + Math.PI / 2);
    stamp(g, planeSprite(c.model, c.papers[i]), 0, 0, (a.size / 32) * c.scale * near, Math.min(1, power * 1.6));
    g.restore();
  }
};
