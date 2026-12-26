import { look } from '../../config/look.js';
import type { ShotDef } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { Projectile } from '../entities/Projectile.js';
import { shotArts } from './shotArts.js';
import { fading, inked, oval, paintHalo, place, poly, sprite, stamp, trace, type G, type Sprite } from './sprites.js';

const S = look.shot;
const H = look.hostileShot;

/** 앞이 넓고 끝이 뾰족한 꼬리. 정사각형에 그려 두고 길이에 맞춰 늘여 쓴다. 원점은 위쪽 가운데가 탄 쪽 */
const tailSprite = (color: string, light: string): Sprite =>
  sprite(`tail:${color}:${light}`, 64, (g) => {
    for (const [w, c, alpha] of [[1, color, S.tailAlpha], [S.tailCore, light, 1]] as const) {
      const f = g.createLinearGradient(0, -32, 0, 32);
      f.addColorStop(0, c);
      f.addColorStop(1, fading(c));
      g.globalAlpha = alpha;
      g.fillStyle = f;
      trace(g, [[-32 * w, -32], [32 * w, -32], [0, 32]]);
      g.fill();
    }
  }, 'shots');

/** 빛 번짐과 하얗게 달아오른 심. 위쪽을 향한다 */
const headSprite = (color: string): Sprite =>
  sprite(`shot:${color}`, S.halo * 2, (g) => {
    glow(g, color, S.halo);
    oval(g, 0, 0, S.body.w, S.body.h, color);
    oval(g, 0, -1, S.core.w, S.core.h, '#ffffff');
  }, 'shots');

const glow = (g: G, color: string, r: number): void => {
  g.globalAlpha = S.haloAlpha;
  paintHalo(g, color, r);
  g.globalAlpha = 1;
};

const hostileHead = (art: string, color: string, r: number): Sprite =>
  sprite(`hostile:${art}:${color}:${r}`, r * H.halo * 2, (g) => {
    const pieces = shotArts[art];
    if (!pieces) throw new Error(`Unknown shot art: '${art}'`);
    const unit = r * H.art;
    glow(g, color, r * H.halo);
    g.scale(unit, unit);
    inked(g, pieces, (H.white + H.red) / unit, color);
    inked(g, pieces, H.white / unit, '#ffffff');
  }, 'shots');

/** 빛줄기 탄 하나. 곧게 나는 탄은 그려 둔 꼬리를 늘여 쓰고, 휘는 탄만 지나온 길을 따라 새로 그린다. */
export const drawShot = (g: G, p: Projectile, def: ShotDef): void => {
  if (p.trail.length > 0) ribbon(g, p, def);
  g.save();
  g.translate(p.x, p.y);
  g.rotate(Math.atan2(p.vy, p.vx) + Math.PI / 2);
  if (p.trail.length === 0) straightTail(g, tailSprite(def.color, def.light), S.tailWidth * def.size, Math.min(p.travelled, def.tail));
  stamp(g, headSprite(def.color), 0, 0, def.size);
  g.restore();
};

/** 적의 탄. 내 탄과 같은 꼬리에 몬스터마다 다른 머리 그림을 얹는다. */
export const drawHostileShot = (g: G, p: Projectile, def: ShotDef, r: number): void => {
  g.save();
  g.translate(p.x, p.y);
  g.rotate(Math.atan2(p.vy, p.vx) + Math.PI / 2);
  straightTail(g, tailSprite(def.color, def.light), r * H.tailWidth, Math.min(p.travelled, def.tail));
  if (def.spin) g.rotate(p.travelled * def.spin);
  stamp(g, hostileHead(def.art ?? '', def.color, r), 0, 0);
  g.restore();
};

const straightTail = (g: G, s: Sprite, width: number, length: number): void => place(g, s, -width / 2, 0, width, length);

const ribbon = (g: G, p: Projectile, def: ShotDef): void => {
  const path: readonly Vec2[] = [p, ...p.trail];
  const last = path.length - 1;
  const end = path[last];
  for (const [w, color, alpha] of [[1, def.color, S.tailAlpha], [S.tailCore, def.light, 1]] as const) {
    const side = (i: number, s: number): [number, number] => {
      const a = path[Math.max(0, i - 1)];
      const b = path[Math.min(last, i + 1)];
      const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const k = (s * w * S.tailWidth * def.size * (1 - i / last)) / 2;
      return [path[i].x - ((b.y - a.y) / d) * k, path[i].y + ((b.x - a.x) / d) * k];
    };
    const f = g.createLinearGradient(p.x, p.y, end.x, end.y);
    f.addColorStop(0, color);
    f.addColorStop(1, fading(color));
    g.globalAlpha = alpha;
    poly(g, [...path.map((_, i) => side(i, 1)), ...path.map((_, i) => side(last - i, -1))], f);
  }
  g.globalAlpha = 1;
};

/** 탄 그림을 미리 그려 둔다. 처음 쏘는 순간에 그리느라 멈칫하지 않게 한다. */
export const prepareShot = (def: ShotDef, radii: readonly number[]): void => {
  tailSprite(def.color, def.light);
  if (!def.art) headSprite(def.color);
  else for (const r of radii) hostileHead(def.art, def.color, r);
};
