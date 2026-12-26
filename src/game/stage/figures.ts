import { look } from '../../config/look.js';
import type { ShotDef } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { Projectile } from '../entities/Projectile.js';
import { disc, halo, inked, oval, sprite, stamp, TAU, type G, type Sprite } from './sprites.js';

const c = look.colors;
/** 물건 둘레로 번지는 빛의 크기(반지름의 배수)와 세기 */
const GLOW = { size: 2, alpha: 0.6 };
/** 회오리를 이루는 고리: 층 수, 층마다 흔들리는 폭과 빠르기 */
const FUNNEL = { rings: 6, swing: 0.2, turn: 0.09, step: 0.9 };

const wing = (g: G): void => {
  g.moveTo(-1, 0.55);
  g.quadraticCurveTo(-0.6, -0.8, 0, -0.8);
  g.quadraticCurveTo(0.6, -0.8, 1, 0.55);
  g.quadraticCurveTo(0.86, 0.8, 0.62, 0.55);
  g.quadraticCurveTo(0.32, -0.15, 0, -0.15);
  g.quadraticCurveTo(-0.32, -0.15, -0.62, 0.55);
  g.quadraticCurveTo(-0.86, 0.8, -1, 0.55);
};

/** 반지름 r짜리 그림 한 장. 칸은 1이 반지름이다. */
const still = (id: string, r: number, reach: number, draw: (g: G, line: number) => void): Sprite =>
  sprite(`figure:${id}:${r}`, r * reach * 2, (g) => {
    g.scale(r, r);
    draw(g, look.outline / r);
  });

const boomerangSprite = (r: number, { color, light }: ShotDef): Sprite =>
  still(`boomerang:${color}`, r, 1.4, (g, line) => {
    inked(g, [[wing, color]], line);
    g.strokeStyle = light;
    g.lineWidth = 0.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-0.7, 0.3);
    g.quadraticCurveTo(-0.42, -0.5, 0, -0.5);
    g.stroke();
  });

/** 빛줄기로 그리지 않는 내 탄. 새 물건은 여기에 추가한다. 원점은 탄 한가운데. */
export const figures: Record<string, (g: G, p: Projectile, def: ShotDef) => void> = {
  orb: (g) => drawOrb(g, { x: 0, y: 0 }),
  flake: (g, p, def) => {
    g.rotate(p.travelled * (def.spin ?? 0));
    stamp(g, still(`flake:${def.color}`, p.radius, 1.9, (k, line) => {
      k.lineCap = 'round';
      for (const [w, color] of [[0.3 + line * 1.6, look.ink], [0.3, def.light]] as const) {
        k.strokeStyle = color;
        k.lineWidth = w;
        k.beginPath();
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI) / 3;
          k.moveTo(Math.cos(a) * 1.3, Math.sin(a) * 1.3);
          k.lineTo(-Math.cos(a) * 1.3, -Math.sin(a) * 1.3);
        }
        k.stroke();
      }
    }), 0, 0);
  },
  boomerang: (g, p, def) => {
    g.rotate(p.travelled * (def.spin ?? 0));
    stamp(g, boomerangSprite(p.radius, def), 0, 0);
  },
  tornado: (g, p, def) => {
    for (let i = 0; i < FUNNEL.rings; i++) {
      const u = i / (FUNNEL.rings - 1);
      const w = p.radius * (1.15 - u * 0.85);
      const x = Math.sin(p.travelled * FUNNEL.turn + i * FUNNEL.step) * p.radius * FUNNEL.swing;
      const y = p.radius * (-1 + u * 2);
      const h = p.radius * 0.3;
      oval(g, x, y, w + 2.2, h + 2.2, look.ink);
      oval(g, x, y, w, h, i % 2 ? def.color : def.light);
    }
  },
  typhoon: (g, p, def) => {
    const spin = p.travelled * (def.spin ?? 0);
    g.strokeStyle = def.light;
    g.lineWidth = 3;
    g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = spin * 0.6 + (i / 3) * TAU;
      g.beginPath();
      g.arc(0, 0, p.radius * (1.1 + i * 0.16), a, a + 1.3);
      g.stroke();
    }
    g.rotate(spin);
    stamp(g, boomerangSprite(p.radius, def), 0, 0);
  },
};

export const drawFigure = (g: G, p: Projectile, def: ShotDef, figure: string): void => {
  const draw = figures[figure];
  if (!draw) throw new Error(`Unknown shot figure: '${figure}'`);
  g.save();
  g.translate(p.x, p.y);
  const r = Math.round(p.radius * GLOW.size);
  stamp(g, halo(def.color, r), 0, 0, 1, GLOW.alpha);
  draw(g, p, def);
  g.restore();
};

/** 비행기 둘레를 도는 구체 */
export const drawOrb = (g: G, { x, y }: Vec2): void => {
  disc(g, x, y, 9.6, look.ink);
  disc(g, x, y, 7.4, c.orb);
  disc(g, x - 1.6, y - 1.8, 3.2, c.orbCore);
};
