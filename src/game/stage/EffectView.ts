import { look } from '../../config/look.js';
import type { EnemyDef, ShotDef, StageDef } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { Enemy } from '../entities/Enemy.js';
import type { Projectile } from '../entities/Projectile.js';
import type { Fx, FxKind } from '../fx/FxSystem.js';
import { drawHostileShot, drawShot, prepareShot } from './ShotView.js';
import { disc, dot, halo, oval, place, poly, sprite, stamp, starPoints, TAU, type G, type Sprite } from './sprites.js';

const c = look.colors;
const STAR_EDGE = 2.4;
const COIN_EDGE = 1.8;
const RING_WIDTH = 5;
/** 불꽃 줄기는 이 시간 동안 날아간 만큼 길다 */
const STREAK_SEC = 0.045;

const q = look.fxSprite;

/** 여러 번 찍는 조각들. 모두 탄과 같은 장에 모아 한 번에 묶여 그려지게 한다 */
const piece = (key: string, size: number, draw: (g: G) => void): Sprite => sprite(`fx:${key}`, size, draw, 'shots');

const flareSprite = (color: string): Sprite =>
  piece(`flare:${color}`, q.flare * 2, (g) => {
    poly(g, starPoints(4, q.flare, q.flare * 0.22), color);
    poly(g, starPoints(4, q.flare * 0.55, q.flare * 0.18), '#ffffff');
  });

const streakSprite = (color: string): Sprite => piece(`streak:${color}`, q.streak.length, (g) => {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(-q.streak.length / 2, -q.streak.length / 2, q.streak.length, q.streak.length, [q.streak.cap]);
  g.fill();
});

/** 테두리 굵기가 크기와 상관없이 같도록 크기마다 따로 둔다 */
const starSprite = (color: string, size: number): Sprite =>
  piece(`star:${color}:${size}`, (size + STAR_EDGE) * 2 + 1, (g) => {
    poly(g, starPoints(5, size + STAR_EDGE, size * 0.5 + STAR_EDGE), look.ink);
    poly(g, starPoints(5, size, size * 0.5), color);
  });

/** turn은 동전이 옆으로 돈 정도(0~1)를 나눈 단계 */
const coinSprite = (color: string, size: number, turn: number): Sprite =>
  piece(`coin:${color}:${size}:${turn}`, (size + COIN_EDGE) * 2 + 1, (g) => {
    const w = (size * turn) / q.coinSteps;
    oval(g, 0, 0, w + COIN_EDGE, size + COIN_EDGE, look.ink);
    oval(g, 0, 0, w, size, color);
  });

const ringSprite = (color: string, size: number, step: number): Sprite => {
  const t = step / q.ring.steps;
  return piece(`ring:${color}:${size}:${step}`, size * 2 + RING_WIDTH, (g) => ring(g, color, size, t));
};

const ring = (g: G, color: string, size: number, t: number): void => {
  g.strokeStyle = color;
  g.lineWidth = RING_WIDTH * t;
  g.beginPath();
  g.arc(0, 0, size * (1 - t * t), 0, TAU);
  g.stroke();
};

const scrapSprite = (color: string): Sprite => piece(`scrap:${color}`, q.scrap, (g) => {
  g.fillStyle = color;
  g.fillRect(-q.scrap, -q.scrap, q.scrap * 2, q.scrap * 2);
});

const orbSprite = (): Sprite => piece('orb', 20, (g) => {
  disc(g, 0, 0, 9.6, look.ink);
  disc(g, 0, 0, 7.4, c.orb);
  disc(g, -1.6, -1.8, 3.2, c.orbCore);
});

/** 효과 종류마다 그리는 법. t는 남은 수명(1→0). 새 종류는 여기에 추가한다. */
const kinds: Record<FxKind, (g: G, f: Fx, t: number, x: number, y: number) => void> = {
  flash: (g, f, t, x, y) => {
    g.globalAlpha = t * 0.7;
    dot(g, x, y, f.size * (1.1 - t * 0.4), '#ffffff');
  },
  glow: (g, f, t, x, y) => {
    g.globalAlpha = 1;
    stamp(g, halo(f.color, look.gather.glow), x, y, (f.size / look.gather.glow) * (0.7 + 0.3 * t), t);
  },
  flare: (g, f, t, x, y) => {
    g.globalAlpha = Math.min(1, t * 2);
    stamp(g, flareSprite(f.color), x, y, (f.size * (0.6 + 0.4 * t)) / q.flare);
  },
  streak: (g, f, t, x, y) => {
    g.globalAlpha = Math.min(1, t * 2);
    const width = f.size * t;
    const length = Math.hypot(f.vx, f.vy) * STREAK_SEC + width;
    g.save();
    g.translate(x, y);
    g.rotate(Math.atan2(f.vy, f.vx));
    place(g, streakSprite(f.color), width / 2 - length, -width / 2, length, width);
    g.restore();
  },
  spark: (g, f, t, x, y) => {
    g.globalAlpha = Math.min(1, t * 1.6);
    dot(g, x, y, f.size, f.color);
  },
  /** 뭉게뭉게 부풀었다 사라지는 종이 먼지 */
  puff: (g, f, t, x, y) => {
    g.globalAlpha = 0.8 * t;
    dot(g, x, y, f.size * (1.25 - t * 0.6), f.color);
  },
  star: (g, f, t, x, y) => {
    g.globalAlpha = Math.min(1, t * 2.5);
    g.save();
    g.translate(x, y);
    g.rotate(f.life * f.spin);
    const s = f.size * (0.5 + 0.5 * t);
    const base = Math.max(1, Math.round(s));
    stamp(g, starSprite(f.color, base), 0, 0, s / base);
    g.restore();
  },
  /** 나선으로 감고 돌며 멀어지는 별. size는 끝에 닿는 거리 */
  swirl: (g, f, t, x, y) => {
    const a = f.angle + (1 - t) * 5;
    const r = f.size * (0.35 + 0.65 * (1 - t * t));
    g.globalAlpha = Math.min(1, t * 3);
    g.save();
    g.translate(x + Math.cos(a) * r, y + Math.sin(a) * r);
    g.rotate(a);
    poly(g, starPoints(5, 9.4, 5.4), look.ink);
    poly(g, starPoints(5, 7, 3.5), f.color);
    g.restore();
  },
  /** 비행기를 감싼 보호막. 끝나기 직전에 옅어진다 */
  bubble: (g, f, t, x, y) => {
    const r = f.size * (1 + Math.sin(f.life * 14) * 0.04);
    g.globalAlpha = Math.min(1, t * 5) * 0.28;
    disc(g, x, y, r, f.color);
    g.globalAlpha = Math.min(1, t * 5);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.stroke();
  },
  coin: (g, f, _t, x, y) => {
    g.globalAlpha = 1;
    stamp(g, coinSprite(f.color, f.size, Math.round(Math.abs(Math.cos(f.life * f.spin)) * q.coinSteps)), x, y);
  },
  /** 맞을 때마다 나오는 작은 고리는 그려 둔 그림을 쓰고, 드물게 나오는 큰 고리만 새로 그린다 */
  ring: (g, f, t, x, y) => {
    g.globalAlpha = t;
    if (f.size <= q.ring.max) {
      stamp(g, ringSprite(f.color, f.size, Math.ceil(t * q.ring.steps)), x, y);
      return;
    }
    g.save();
    g.translate(x, y);
    ring(g, f.color, f.size, t);
    g.restore();
  },
  scrap: (g, f, t, x, y) => {
    g.save();
    g.globalAlpha = Math.min(1, t * 2);
    g.translate(x, y);
    g.rotate(f.life * f.spin);
    g.scale(1, Math.cos(f.life * f.spin * 1.7));
    place(g, scrapSprite(f.color), -f.size / 2, -f.size / 2, f.size, f.size);
    g.restore();
  },
};

/** 효과 조각들을 그린다. 무대 밖(강화 화면)에서도 쓴다. */
export const drawBursts = (g: G, list: readonly Fx[]): void => {
  for (const f of list) kinds[f.kind](g, f, f.life / f.max, f.x + (f.anchor?.x ?? 0), f.y + (f.anchor?.y ?? 0));
  g.globalAlpha = 1;
};

/** 탄, 구체, 처치 효과. 탄은 모두 빛줄기이고, 빨강은 적의 탄에만 쓴다. */
export class EffectView {
  constructor(
    private readonly shots: Record<string, ShotDef>,
    private readonly def: StageDef,
    enemies: Record<string, EnemyDef>,
  ) {
    this.prepare(Object.values(enemies));
  }

  /** 쓰일 탄 그림을 미리 모아 둔다. 적의 탄은 공격마다 크기가 다르다. */
  private prepare(enemies: readonly EnemyDef[]): void {
    const guns = enemies.flatMap((e) => [...(e.guns ?? []), ...(e.lateGuns ?? [])]);
    for (const [id, shot] of Object.entries(this.shots)) prepareShot(shot, guns.filter((g) => g.shape === id).map((g) => g.radius * this.def.dangerScale));
  }

  mine(g: G, projectiles: readonly Projectile[]): void {
    for (const p of projectiles) if (!p.hostile) drawShot(g, p, this.shots[p.spec.shape]);
  }

  /** 적이 쏘기 직전 몸 앞으로 모여드는 붉은 기운. */
  gathers(g: G, enemies: readonly Enemy[]): void {
    const k = look.gather;
    for (const e of enemies) {
      const u = e.gathering;
      if (u <= 0) continue;
      const y = e.y + e.radius * k.drop;
      stamp(g, halo(c.danger, k.glow), e.x, y, 0.4 + u * 0.8, 0.8 * u);
      for (let i = 0; i < k.motes; i++) {
        const a = (i / k.motes) * TAU + u * 1.5;
        const r = k.reach * (1 - ((u * 1.6 + i / k.motes) % 1));
        dot(g, e.x + Math.cos(a) * r, y + Math.sin(a) * r, k.mote, c.danger);
      }
      dot(g, e.x, y, k.core * u + 1.4, '#ffffff');
      dot(g, e.x, y, k.core * u, c.danger);
    }
  }

  /** 적의 탄. 다른 모든 것 위에 그린다. */
  hostile(g: G, projectiles: readonly Projectile[]): void {
    for (const p of projectiles) if (p.hostile) drawHostileShot(g, p, this.shots[p.spec.shape], p.radius * this.def.dangerScale);
  }

  orbs(g: G, orbs: readonly Vec2[]): void {
    for (const o of orbs) stamp(g, orbSprite(), o.x, o.y);
  }
}
