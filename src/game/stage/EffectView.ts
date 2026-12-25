import { look } from '../../config/look.js';
import type { ShotDef, StageDef } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { Enemy } from '../entities/Enemy.js';
import type { Projectile } from '../entities/Projectile.js';
import type { Fx } from '../fx/FxSystem.js';
import { drawHostileTail, drawShot } from './ShotView.js';
import { disc, halo, oval, poly, stamp, starPoints, TAU, type G } from './sprites.js';

const c = look.colors;
/** 불꽃 줄기는 이 시간 동안 날아간 만큼 길다 */
const STREAK_SEC = 0.045;

/** 탄, 구체, 처치 효과. 내 탄은 빛줄기, 적의 탄은 테두리를 두른 빨간 동그라미라 한눈에 갈린다. */
export class EffectView {
  constructor(
    private readonly shots: Record<string, ShotDef>,
    private readonly def: StageDef,
  ) {}

  mine(g: G, projectiles: readonly Projectile[]): void {
    for (const p of projectiles) if (!p.hostile) drawShot(g, p, this.shots[p.spec.shape]);
  }

  /** 적이 쏘기 직전 몸 앞으로 모여드는 붉은 기운. */
  gathers(g: G, enemies: readonly Enemy[]): void {
    const q = look.gather;
    for (const e of enemies) {
      const u = e.gathering;
      if (u <= 0) continue;
      const y = e.y + e.radius * q.drop;
      stamp(g, halo(c.danger, q.glow), e.x, y, 0.4 + u * 0.8, 0.8 * u);
      for (let i = 0; i < q.motes; i++) {
        const a = (i / q.motes) * TAU + u * 1.5;
        const r = q.reach * (1 - ((u * 1.6 + i / q.motes) % 1));
        disc(g, e.x + Math.cos(a) * r, y + Math.sin(a) * r, q.mote, c.danger);
      }
      disc(g, e.x, y, q.core * u + 1.4, '#ffffff');
      disc(g, e.x, y, q.core * u, c.danger);
    }
  }

  /** 적의 탄. 다른 모든 것 위에 그린다. */
  hostile(g: G, projectiles: readonly Projectile[], time: number): void {
    for (const p of projectiles) {
      if (!p.hostile) continue;
      const r = p.radius * this.def.dangerScale;
      drawHostileTail(g, p, this.shots[p.spec.shape], r * 2);
      disc(g, p.x, p.y, r + 4, look.ink);
      disc(g, p.x, p.y, r + 2.4, '#ffffff');
      disc(g, p.x, p.y, r, c.danger);
      disc(g, p.x, p.y, r * (0.4 + Math.sin(time * 18) * 0.08), c.dangerCore);
    }
  }

  orbs(g: G, orbs: readonly Vec2[]): void {
    for (const o of orbs) {
      disc(g, o.x, o.y, 9.6, look.ink);
      disc(g, o.x, o.y, 7.4, c.orb);
      disc(g, o.x - 1.6, o.y - 1.8, 3.2, c.orbCore);
    }
  }

  bursts(g: G, list: readonly Fx[]): void {
    for (const f of list) {
      const t = f.life / f.max;
      const x = f.x + (f.anchor?.x ?? 0);
      const y = f.y + (f.anchor?.y ?? 0);
      if (f.kind === 'flash') {
        g.globalAlpha = t * 0.7;
        disc(g, f.x, f.y, f.size * (1.1 - t * 0.4), '#ffffff');
      } else if (f.kind === 'glow') {
        g.globalAlpha = 1;
        stamp(g, halo(f.color, look.gather.glow), x, y, (f.size / look.gather.glow) * (0.7 + 0.3 * t), t);
      } else if (f.kind === 'flare') {
        g.globalAlpha = Math.min(1, t * 2);
        const s = f.size * (0.6 + 0.4 * t);
        g.save();
        g.translate(x, y);
        poly(g, starPoints(4, s, s * 0.22), f.color);
        poly(g, starPoints(4, s * 0.55, s * 0.18), '#ffffff');
        g.restore();
      } else if (f.kind === 'streak') {
        g.globalAlpha = Math.min(1, t * 2);
        g.strokeStyle = f.color;
        g.lineWidth = f.size * t;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(f.x, f.y);
        g.lineTo(f.x - f.vx * STREAK_SEC, f.y - f.vy * STREAK_SEC);
        g.stroke();
      } else if (f.kind === 'spark') {
        g.globalAlpha = Math.min(1, t * 1.6);
        disc(g, f.x, f.y, f.size, f.color);
      } else if (f.kind === 'coin') {
        g.globalAlpha = Math.min(1, t * 3);
        const w = f.size * Math.abs(Math.cos(f.life * f.spin));
        oval(g, f.x, f.y, w + 1.8, f.size + 1.8, look.ink);
        oval(g, f.x, f.y, w, f.size, f.color);
      } else if (f.kind === 'ring') {
        g.globalAlpha = t;
        g.strokeStyle = c.ring;
        g.lineWidth = 5 * t;
        g.beginPath();
        g.arc(f.x, f.y, f.size * (1 - t * t), 0, Math.PI * 2);
        g.stroke();
      } else {
        g.save();
        g.globalAlpha = Math.min(1, t * 2);
        g.translate(f.x, f.y);
        g.rotate(f.life * f.spin);
        g.scale(1, Math.cos(f.life * f.spin * 1.7));
        g.fillStyle = f.color;
        g.fillRect(-f.size / 2, -f.size / 2, f.size, f.size);
        g.restore();
      }
    }
    g.globalAlpha = 1;
  }
}
