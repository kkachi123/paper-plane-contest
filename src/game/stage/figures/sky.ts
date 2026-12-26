import { look } from '../../../config/look.js';
import type { ShotDef } from '../../../config/types.js';
import { seeded } from '../../../core/math.js';
import type { Projectile } from '../../entities/Projectile.js';
import { fading, stamp, type G, type Sprite } from '../sprites.js';
import { soften, still } from './glow.js';

const R = look.rain;

/** 모난 얼음덩이. 한쪽 면이 하얗게 빛난다 */
const lump = (r: number, { color, light }: ShotDef): Sprite =>
  still(`hail:${color}`, r, 1.6, (g) => {
    const body = [[-0.3, -1.05], [0.55, -0.9], [1.05, -0.1], [0.75, 0.75], [-0.1, 1.05], [-0.95, 0.6], [-1, -0.35]] as const;
    g.beginPath();
    for (const [x, y] of body) g.lineTo(x, y);
    g.closePath();
    soften(g, color, 0.4);
    g.fillStyle = light;
    g.fill();
    for (const [fill, alpha, pts] of [[color, 0.5, [[1.05, -0.1], [0.75, 0.75], [-0.1, 1.05], [0.15, 0.1]]], ['#ffffff', 0.95, [[-0.3, -1.05], [0.55, -0.9], [0.15, 0.1], [-0.55, -0.1]]]] as const) {
      g.globalAlpha = alpha;
      g.fillStyle = fill;
      g.beginPath();
      for (const [x, y] of pts) g.lineTo(x, y);
      g.closePath();
      g.fill();
    }
  });

/** 구르며 떨어지는 우박 */
export const hail = (g: G, p: Projectile, def: ShotDef): void => {
  g.rotate(p.travelled * R.tumble);
  stamp(g, lump(Math.round(p.radius), def), 0, 0, def.size);
};

/** 뭉게뭉게 겹친 먹구름. 칸은 1이 구름의 반폭이다 */
const puffs = (r: number, { color, light }: ShotDef): Sprite =>
  still(`cloud:${color}`, r, 1.35, (g) => {
    const lobes = [[-0.62, 0.06, 0.34], [-0.2, -0.16, 0.46], [0.3, -0.1, 0.42], [0.68, 0.1, 0.3], [0, 0.14, 0.4]] as const;
    const heap = (dy: number, grow: number): void => {
      g.beginPath();
      for (const [x, y, s] of lobes) {
        g.moveTo(x + s * grow, y * 0.8 + dy);
        g.arc(x, y * 0.8 + dy, s * grow, 0, Math.PI * 2);
      }
    };
    heap(0, 1);
    soften(g, light, 0.14);
    g.fillStyle = color;
    g.fill();
    g.globalAlpha = 0.35;
    g.fillStyle = '#ffffff';
    heap(-0.09, 0.72);
    g.fill();
  });

/** 비를 뿌리는 먹구름: 비가 닿는 곳을 옅은 물빛으로 알리고, 빗줄기가 쏟아진다. 나타날 때와 사라질 때는 옅다. */
export const cloud = (g: G, p: Projectile, def: ShotDef): void => {
  const show = Math.min(1, p.age / R.inSec, ((p.spec.lastSec ?? 0) - p.age) / R.outSec);
  const base = g.globalAlpha * Math.max(0, show);
  const rain = p.spec.reach ?? 0;
  const w = p.radius;
  const veil = g.createLinearGradient(0, 0, 0, rain);
  veil.addColorStop(0, def.light);
  veil.addColorStop(1, fading(def.light));
  g.globalAlpha = base * R.veil;
  g.fillStyle = veil;
  g.fillRect(-w, 0, w * 2, rain);
  g.globalAlpha = base * R.alpha;
  g.strokeStyle = def.light;
  g.lineWidth = R.width;
  g.lineCap = 'round';
  g.beginPath();
  for (let i = 0; i < w * R.perPx; i++) {
    const y = (seeded(i, 2) * rain + p.age * R.speed * (0.8 + seeded(i, 3) * 0.4)) % rain;
    const x = (seeded(i, 1) * 2 - 1) * w * 0.94;
    g.moveTo(x, y);
    g.lineTo(x, Math.min(rain, y + R.length));
  }
  g.stroke();
  g.globalAlpha = base;
  stamp(g, puffs(Math.round(w), def), Math.sin(p.age * 2) * 2, 0);
};
