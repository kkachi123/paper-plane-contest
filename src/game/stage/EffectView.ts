import { look } from '../../config/look.js';
import type { ShotDef, StageDef } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { Projectile } from '../entities/Projectile.js';
import type { Fx } from '../fx/FxSystem.js';
import { disc, oval, type G } from './sprites.js';

const c = look.colors;

/** 탄, 구체, 처치 효과. 내 탄은 작고 옅게, 적의 탄은 크고 붉게 그려 한눈에 갈린다. */
export class EffectView {
  constructor(
    private readonly shots: Record<string, ShotDef>,
    private readonly def: StageDef,
  ) {}

  mine(g: G, projectiles: readonly Projectile[]): void {
    for (const p of projectiles) {
      if (p.hostile) continue;
      const def = this.shots[p.spec.shape];
      const r = Math.max(def.minSize, p.radius * 0.8);
      const turn = Math.atan2(p.vy, p.vx);
      oval(g, p.x, p.y, r * def.stretch, r, def.color, turn);
      oval(g, p.x, p.y, r * def.stretch * 0.6, r * 0.5, def.core, turn);
    }
  }

  /** 적의 탄. 다른 모든 것 위에 그린다. */
  hostile(g: G, projectiles: readonly Projectile[], time: number): void {
    for (const p of projectiles) {
      if (!p.hostile) continue;
      const r = Math.max(this.shots[p.spec.shape].minSize, p.radius) * this.def.dangerScale;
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
      if (f.kind === 'flash') {
        g.globalAlpha = t * 0.7;
        disc(g, f.x, f.y, f.size * (1.1 - t * 0.4), '#ffffff');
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
