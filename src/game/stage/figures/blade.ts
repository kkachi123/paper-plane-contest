import { look } from '../../../config/look.js';
import type { ShotDef } from '../../../config/types.js';
import type { Projectile } from '../../entities/Projectile.js';
import { stamp, TAU, type G, type Sprite } from '../sprites.js';
import { soften, still } from './glow.js';

const B = look.blade;
const W = look.gale;

/** 끝이 뾰족하고 가운데가 도톰한 초승달 */
const crescent = (g: G): void => {
  g.beginPath();
  g.arc(0, 0.12, 1.05, Math.PI * 1.06, Math.PI * 1.94);
  g.quadraticCurveTo(0.42, -0.52, 0, -0.5);
  g.quadraticCurveTo(-0.42, -0.52, Math.cos(Math.PI * 1.06) * 1.05, 0.12 + Math.sin(Math.PI * 1.06) * 1.05);
  g.closePath();
};

/** 바깥 날이 하얗게 빛나는 초승달 */
const blade = (r: number, { color, light }: ShotDef): Sprite =>
  still(`blade:${color}`, r, 1.4, (g) => {
    crescent(g);
    soften(g, color, 0.26);
    const f = g.createLinearGradient(0, -0.95, 0, -0.1);
    for (const [at, c] of [[0, '#ffffff'], [0.35, light], [0.8, color], [1, color]] as const) f.addColorStop(at, c);
    g.fillStyle = f;
    g.fill();
  });

/** 날이 휩쓸고 지나간 자리. 날 쪽이 진하고 뒤로 갈수록 가늘고 옅다 */
const sweep = (r: number, { color, light }: ShotDef): Sprite =>
  still(`sweep:${color}`, r, 1.4, (g) => {
    g.lineCap = 'butt';
    for (let i = 0; i < B.steps; i++) {
      const u = 1 - i / B.steps;
      const a = Math.PI * 1.06 - (i * B.sweep) / B.steps;
      for (const [w, c, alpha] of [[0.34, color, 0.4], [0.12, light, 0.9]] as const) {
        g.globalAlpha = alpha * u * u;
        g.strokeStyle = c;
        g.lineWidth = w * (0.35 + 0.65 * u);
        g.beginPath();
        g.arc(0, 0.12, 0.92, a - B.sweep / B.steps - 0.01, a);
        g.stroke();
      }
    }
  });

/** 휩쓴 자국을 남기며 도는 날 */
const spinning = (g: G, p: Projectile, def: ShotDef): void => {
  const r = Math.round(p.radius * B.size);
  g.save();
  g.rotate(p.travelled * (def.spin ?? 0));
  stamp(g, sweep(r, def), 0, 0);
  stamp(g, blade(r, def), 0, 0);
  g.restore();
};

/** 부메랑: 도는 초승달. 휘는 궤적은 꼬리가 그린다. */
export const boomerang = spinning;

/** 태풍 부메랑: 도는 초승달을 바람 띠가 감고 돈다. */
export const gale = (g: G, p: Projectile, def: ShotDef): void => {
  const base = g.globalAlpha;
  const turn = p.travelled * (def.spin ?? 0);
  g.lineCap = 'round';
  for (let i = 0; i < W.bands; i++) {
    const a = turn * 0.6 + (i / W.bands) * TAU;
    for (const [w, c] of [[W.width * 2, def.color], [W.width, def.light]] as const) {
      g.globalAlpha = base * W.alpha * (c === def.color ? 0.5 : 1);
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.arc(0, 0, p.radius * B.size * (1.15 + i * 0.15), a, a + W.arc);
      g.stroke();
    }
  }
  g.globalAlpha = base;
  spinning(g, p, def);
};
