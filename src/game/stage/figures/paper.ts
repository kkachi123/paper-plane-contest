import { look } from '../../../config/look.js';
import type { ShotDef } from '../../../config/types.js';
import { seeded } from '../../../core/math.js';
import type { Projectile } from '../../entities/Projectile.js';
import { fading, stamp, type G, type Sprite } from '../sprites.js';
import { soften, still } from './glow.js';

const S = look.greatSword;
const F = look.fleet;

const face = (g: G, p: Projectile): void => g.rotate(Math.atan2(p.vy, p.vx) + Math.PI / 2);

/** 종이 칼이 지나간 하얀 초승달. 위쪽이 날이다 */
const arc = (r: number, { color, light }: ShotDef): Sprite =>
  still(`slash:${color}`, r, 1.5, (g) => {
    g.beginPath();
    g.arc(0, 0.55, 1.2, Math.PI * 1.12, Math.PI * 1.88);
    g.quadraticCurveTo(0, -0.62, Math.cos(Math.PI * 1.12) * 1.2, 0.55 + Math.sin(Math.PI * 1.12) * 1.2);
    g.closePath();
    soften(g, color, 0.2);
    const f = g.createLinearGradient(0, -0.7, 0, 0.1);
    for (const [at, c] of [[0, '#ffffff'], [0.4, light], [1, color]] as const) f.addColorStop(at, c);
    g.fillStyle = f;
    g.fill();
  });

/** 앞으로 나아가며 옅어지는 칼바람 */
export const slash = (g: G, p: Projectile, def: ShotDef): void => {
  const base = g.globalAlpha;
  const s = arc(Math.round(p.radius), def);
  for (const [back, alpha] of [[16, 0.25], [8, 0.45], [0, 1]] as const) {
    g.globalAlpha = base * alpha * (1 - p.spent ** 2 * 0.7);
    stamp(g, s, 0, back);
  }
  g.globalAlpha = base;
};

const balloonSprite = (r: number, { color, light }: ShotDef): Sprite =>
  still(`balloon:${color}`, r, 1.7, (g) => {
    g.beginPath();
    g.ellipse(0, 0, 0.95, 1.05, 0, 0, Math.PI * 2);
    soften(g, color, 0.35);
    const f = g.createRadialGradient(-0.35, -0.4, 0.1, 0, 0, 1.1);
    f.addColorStop(0, light);
    f.addColorStop(1, color);
    g.fillStyle = f;
    g.fill();
    g.fillStyle = color;
    g.beginPath();
    for (const [x, y] of [[0, 0.95], [0.3, 1.4], [-0.3, 1.4]]) g.lineTo(x, y);
    g.closePath();
    g.fill();
  });

/** 출렁이며 날아가는 물풍선. 높이 떠오를수록 커 보인다 */
export const balloon = (g: G, p: Projectile, def: ShotDef): void => {
  const wobble = Math.sin(p.age * 26) * 0.12;
  const lift = 1 + Math.sin(p.spent * Math.PI) * 0.45;
  g.rotate(p.age * 5);
  g.scale(lift * (1 + wobble), lift * (1 - wobble));
  stamp(g, balloonSprite(Math.round(p.radius), def), 0, 0);
};

/** 위로 나는 작은 종이비행기 한 장 */
const paperPlane = (r: number, tint: string): Sprite =>
  still(`fleet:${tint}`, r, 1.6, (g) => {
    g.beginPath();
    for (const [x, y] of [[0, -1.2], [0.85, 0.9], [0, 0.5], [-0.85, 0.9]]) g.lineTo(x, y);
    g.closePath();
    soften(g, tint, 0.4);
    for (const [fill, pts] of [['#ffffff', [[0, -1.2], [0, 0.5], [-0.85, 0.9]]], [tint, [[0, -1.2], [0.85, 0.9], [0, 0.5]]]] as const) {
      g.fillStyle = fill;
      g.beginPath();
      for (const [x, y] of pts) g.lineTo(x, y);
      g.closePath();
      g.fill();
    }
  });

/** 아이들이 던진 비행기라 색이 저마다 다르다 */
export const fleet = (g: G, p: Projectile): void => {
  const tint = F.colors[Math.floor(seeded(Math.round(p.spec.x), Math.round(p.spec.y)) * F.colors.length)];
  g.rotate(Math.sin(p.age * 5 + p.spec.x) * 0.1);
  stamp(g, paperPlane(Math.round(p.radius), tint), 0, 0);
};

/** 종이를 접어 만든 긴 칼. 원점은 손잡이이고 위쪽이 칼끝이다 */
const longSword = (g: G, length: number, w: number, { color, light }: ShotDef): void => {
  const tip = -length;
  const hilt = -S.hilt;
  g.beginPath();
  for (const [x, y] of [[-w, hilt], [-w * 0.8, tip + w * 2.6], [0, tip], [w * 0.8, tip + w * 2.6], [w, hilt]]) g.lineTo(x, y);
  g.closePath();
  soften(g, color, w * 0.7);
  g.fillStyle = light;
  g.fill();
  // 접힌 쪽은 그늘지고, 가운데로 접은 줄이 지나간다
  g.fillStyle = S.shade;
  g.beginPath();
  for (const [x, y] of [[0, tip], [w * 0.8, tip + w * 2.6], [w, hilt], [0, hilt]]) g.lineTo(x, y);
  g.closePath();
  g.fill();
  g.fillStyle = S.guard;
  g.beginPath();
  g.roundRect(-w * 1.9, hilt - 5, w * 3.8, 12, 5);
  g.fill();
};

/** 거대 종이 검: 휩쓴 자리에 부채꼴 빛이 남는다. */
export const sword = (g: G, p: Projectile, def: ShotDef): void => {
  const base = g.globalAlpha;
  const length = p.spec.reach ?? 0;
  const [from, now] = [Math.atan2(p.spec.vy, p.spec.vx), Math.atan2(p.vy, p.vx)];
  // 위쪽을 0으로 재면 왼쪽과 오른쪽이 끊기지 않고 이어진다
  const up = (a: number): number => Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2));
  const [a, b] = [up(from), up(now)];
  const lag = Math.sign(b - a) * Math.min(Math.abs(b - a), S.lag);
  const show = Math.min(1, (1 - p.spent) / S.fade);
  if (lag !== 0) {
    const f = g.createRadialGradient(0, 0, length * 0.15, 0, 0, length);
    f.addColorStop(0, fading(def.color));
    f.addColorStop(0.6, def.color);
    f.addColorStop(1, '#ffffff');
    g.fillStyle = f;
    for (let i = 0; i < S.steps; i++) {
      const [s, e] = [b - (lag * i) / S.steps, b - (lag * (i + 1)) / S.steps].map((v) => v - Math.PI / 2);
      g.globalAlpha = base * show * S.trail * (1 - i / S.steps);
      g.beginPath();
      g.moveTo(0, 0);
      g.arc(0, 0, length * 0.97, s, e, e < s);
      g.closePath();
      g.fill();
    }
  }
  g.globalAlpha = base * show;
  face(g, p);
  longSword(g, length, p.radius * 0.6, def);
  g.globalAlpha = base;
};
