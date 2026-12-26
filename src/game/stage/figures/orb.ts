import { look } from '../../../config/look.js';
import type { ShotDef } from '../../../config/types.js';
import type { Vec2 } from '../../../core/math.js';
import type { Projectile } from '../../entities/Projectile.js';
import { fading, stamp, type G, type Sprite } from '../sprites.js';
import { still } from './glow.js';

const O = look.orb;

/** 가운데가 하얗게 달아오른 빛 구슬 */
const orbSprite = (r: number, { color, light }: ShotDef): Sprite =>
  still(`orb:${color}`, r, 1.9, (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 1.9);
    for (const [at, c] of [[0, '#ffffff'], [0.24, light], [0.44, color], [0.54, `${color}88`], [1, fading(color)]] as const) f.addColorStop(at, c);
    g.fillStyle = f;
    g.fillRect(-1.9, -1.9, 3.8, 3.8);
  });

/** 적에게 날아가는 구슬. 긴 꼬리는 꼬리가 그린다. */
export const orb = (g: G, p: Projectile, def: ShotDef): void => stamp(g, orbSprite(Math.round(p.radius), def), 0, 0);

/** 비행기(center) 둘레를 도는 구슬 하나. 지나온 쪽으로 작은 구슬들이 옅게 이어진다. */
export const orbiting = (g: G, { x, y }: Vec2, center: Vec2, r: number, def: ShotDef): void => {
  const s = orbSprite(r, def);
  const reach = Math.hypot(x - center.x, y - center.y);
  const turn = Math.atan2(y - center.y, x - center.x);
  for (let i = O.ghosts; i >= 0; i--) {
    const a = turn - i * O.gap;
    stamp(g, s, center.x + Math.cos(a) * reach, center.y + Math.sin(a) * reach, O.shrink ** i, O.fade ** i);
  }
};
