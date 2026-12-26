import { look } from '../../../config/look.js';
import type { ShotDef } from '../../../config/types.js';
import type { Projectile } from '../../entities/Projectile.js';
import { fading, halo, stamp, type G, type Sprite } from '../sprites.js';
import { soften, still } from './glow.js';

const K = look.smoke;
/** 미사일과 창의 크기(px) */
const SIZE = { missile: 8, spear: 10 };

/** 위쪽을 향하는 뾰족한 촉. waist는 가장 넓은 곳의 반폭 */
const tip = (id: string, r: number, waist: number, { color, light }: ShotDef): Sprite =>
  still(`${id}:${color}`, r, 1.9, (g) => {
    g.beginPath();
    g.moveTo(0, -1.3);
    g.quadraticCurveTo(waist, -0.3, waist, 0.1);
    g.quadraticCurveTo(waist * 0.5, 0.7, 0, 1.2);
    g.quadraticCurveTo(-waist * 0.5, 0.7, -waist, 0.1);
    g.quadraticCurveTo(-waist, -0.3, 0, -1.3);
    g.closePath();
    soften(g, color, 0.3);
    const f = g.createLinearGradient(0, -1.3, 0, 1.2);
    for (const [at, c] of [[0, '#ffffff'], [0.4, light], [0.75, color], [1, fading(color)]] as const) f.addColorStop(at, c);
    g.fillStyle = f;
    g.fill();
  });

const face = (g: G, p: Projectile): void => g.rotate(Math.atan2(p.vy, p.vx) + Math.PI / 2);

/** 보랏빛 불꽃 촉이 옅은 연기를 남기며 날아간다. */
export const missile = (g: G, p: Projectile, def: ShotDef): void => {
  const last = p.trail.length - 1;
  p.trail.forEach(({ x, y }, i) => {
    const u = i / last || 0;
    const r = K.from + (K.to - K.from) * u;
    if (i % 2) stamp(g, halo(K.color, 12), x - p.x, y - p.y, r / 6, K.alpha * (1 - u));
  });
  face(g, p);
  stamp(g, tip('missile', SIZE.missile, 0.55, def), 0, 0, def.size);
};

/** 길고 날카로운 창끝. 옆으로 잔 전기가 튄다. */
export const spear = (g: G, p: Projectile, def: ShotDef): void => {
  face(g, p);
  stamp(g, tip('spear', SIZE.spear, 0.26, def), 0, 0, def.size);
};
