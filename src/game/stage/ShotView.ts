import { look } from '../../config/look.js';
import type { ShotDef } from '../../config/types.js';
import { clamp, type Vec2 } from '../../core/math.js';
import type { Projectile } from '../entities/Projectile.js';
import { figureOf } from './figures.js';
import { shotArts } from './shotArts.js';
import { fading, halo, inked, oval, poly, sprite, stamp, trace, type G, type Sprite } from './sprites.js';

const S = look.shot;
const H = look.hostileShot;

/** 앞이 넓고 끝이 뾰족한 꼬리. 정사각형에 그려 두고 길이에 맞춰 늘여 쓴다. 원점은 위쪽 가운데가 탄 쪽 */
const tailSprite = (color: string, light: string, strong: number): Sprite =>
  sprite(`tail:${color}:${light}:${strong}`, 64, (g) => {
    for (const [w, c, alpha] of [[1, color, strong], [S.tailCore, light, 1]] as const) {
      const f = g.createLinearGradient(0, -32, 0, 32);
      f.addColorStop(0, c);
      f.addColorStop(1, fading(c));
      g.globalAlpha = alpha;
      g.fillStyle = f;
      trace(g, [[-32 * w, -32], [32 * w, -32], [0, 32]]);
      g.fill();
    }
  });

/** 빛 번짐과 하얗게 달아오른 심. 위쪽을 향한다 */
const headSprite = (color: string): Sprite =>
  sprite(`shot:${color}`, S.halo * 2, (g) => {
    stamp(g, halo(color, S.halo), 0, 0, 1, S.haloAlpha);
    oval(g, 0, 0, S.body.w, S.body.h, color);
    oval(g, 0, -1, S.core.w, S.core.h, '#ffffff');
  });

const hostileHead = (art: string, color: string, r: number): Sprite =>
  sprite(`hostile:${art}:${color}:${r}`, r * H.halo * 2, (g) => {
    const pieces = shotArts[art];
    if (!pieces) throw new Error(`Unknown shot art: '${art}'`);
    const unit = r * H.art;
    stamp(g, halo(color, r * H.halo), 0, 0, 1, H.haloAlpha);
    g.scale(unit, unit);
    inked(g, pieces, (H.white + H.red) / unit, color);
    inked(g, pieces, H.white / unit, '#ffffff');
  });

/** 줄지어 나가는 내 탄이 지금 얼마나 진한지. 멀리 갈수록, 옆으로 벌어질수록 옅어져 적을 가리지 않는다. */
const strength = (p: Projectile): number => {
  const { far, side } = look.mine;
  const gone = clamp((p.travelled - far.from) / (far.to - far.from), 0, 1);
  const aside = clamp((Math.abs(p.vx) / (Math.hypot(p.vx, p.vy) || 1) - side.from) / (side.to - side.from), 0, 1);
  return (1 - gone * (1 - far.min)) * (1 - aside * side.by);
};

/** 내 탄 하나: 꼬리 위에 머리를 얹는다. 곧게 나는 탄은 그려 둔 꼬리를 늘여 쓰고, 휘는 탄만 지나온 길을 따라 새로 그린다. */
export const drawShot = (g: G, p: Projectile, def: ShotDef): void => {
  g.save();
  g.globalAlpha = def.fades ? strength(p) : 1;
  if (def.tail > 0 && p.trail.length > 0) ribbon(g, p, def);
  g.translate(p.x, p.y);
  if (p.spec.scale) g.scale(p.spec.scale, p.spec.scale);
  if (def.tail > 0 && p.trail.length === 0) {
    g.save();
    face(g, p);
    straightTail(g, tailSprite(def.color, def.light, S.tailAlpha), S.tailWidth * def.size, Math.min(p.travelled, def.tail));
    g.restore();
  }
  if (def.figure) figureOf(def.figure)(g, p, def);
  else {
    face(g, p);
    stamp(g, headSprite(def.color), 0, 0, def.size);
  }
  g.restore();
};

const face = (g: G, p: Projectile): void => g.rotate(Math.atan2(p.vy, p.vx) + Math.PI / 2);

/** 적의 탄. 내 탄과 같은 꼬리에 몬스터마다 다른 머리 그림을 얹는다. */
export const drawHostileShot = (g: G, p: Projectile, def: ShotDef, r: number): void => {
  g.save();
  g.translate(p.x, p.y);
  face(g, p);
  straightTail(g, tailSprite(def.color, def.light, H.tailAlpha), r * H.tailWidth, Math.min(p.travelled, def.tail));
  if (def.spin) g.rotate(p.travelled * def.spin);
  stamp(g, hostileHead(def.art ?? '', def.color, r), 0, 0);
  g.restore();
};

const straightTail = (g: G, s: Sprite, width: number, length: number): void => g.drawImage(s.img, -width / 2, 0, width, length);

/** 지나온 길에서 꼬리 길이만큼만 잘라 쓴다. */
const pathOf = (p: Projectile, length: number): Vec2[] => {
  const path: Vec2[] = [p];
  let left = length;
  for (const at of p.trail) {
    const last = path[path.length - 1];
    left -= Math.hypot(at.x - last.x, at.y - last.y);
    if (left < 0) break;
    path.push(at);
  }
  return path;
};

const ribbon = (g: G, p: Projectile, def: ShotDef): void => {
  const path = pathOf(p, def.tail);
  const last = path.length - 1;
  if (last < 1) return;
  const end = path[last];
  const base = g.globalAlpha;
  for (const [w, color, alpha] of [[1, def.color, S.tailAlpha], [S.tailCore, def.light, 0.85]] as const) {
    const side = (i: number, s: number): [number, number] => {
      const a = path[Math.max(0, i - 1)];
      const b = path[Math.min(last, i + 1)];
      const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const k = (s * w * S.tailWidth * def.size * (1 - i / last)) / 2;
      return [path[i].x - ((b.y - a.y) / d) * k, path[i].y + ((b.x - a.x) / d) * k];
    };
    const f = g.createLinearGradient(p.x, p.y, end.x, end.y);
    // 도는 물건은 어느 쪽도 뒤가 아니라서, 꼬리가 몸에 붙지 않고 조금 떨어진 곳에서 피어난다
    f.addColorStop(0, def.spin ? fading(color) : color);
    f.addColorStop(def.spin ? S.tailBloom : 0, color);
    f.addColorStop(1, fading(color));
    g.globalAlpha = base * alpha;
    poly(g, [...path.map((_, i) => side(i, 1)), ...path.map((_, i) => side(last - i, -1))], f);
  }
  g.globalAlpha = base;
};
