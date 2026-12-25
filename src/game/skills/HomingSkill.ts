import type { SkillDef } from '../../config/types.js';
import type { Enemy } from '../entities/Enemy.js';
import type { Projectile } from '../entities/Projectile.js';
import { DEG, num, str, type ISkill, type SkillContext } from './ISkill.js';

/** 일정 간격마다 가장 가까운 적을 쫓는 미사일을 단계 수만큼 쏜다. */
export class HomingSkill implements ISkill {
  private count = 0;
  private timer = 0;

  constructor(
    readonly def: SkillDef,
    private readonly ctx: SkillContext,
  ) {}

  onLevel(level: number): void {
    this.count = level;
  }

  update(dt: number): void {
    this.timer -= dt;
    if (this.timer > 0) return;
    this.timer += num(this.def, 'interval');
    const d = this.def;
    const p = this.ctx.world.player;
    const speed = num(d, 'speed');
    const spread = num(d, 'spreadDeg') * DEG;
    for (let i = 0; i < this.count; i++) {
      const a = -Math.PI / 2 + (this.count === 1 ? 0 : (i / (this.count - 1) - 0.5) * spread * 2);
      this.ctx.world.addProjectile(
        this.ctx.factory.createProjectile({
          x: p.x,
          y: p.y,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          damage: num(d, 'damage') * this.ctx.stats.damageMul,
          radius: num(d, 'radius'),
          pierce: 0,
          shape: str(d, 'shape'),
          tag: 'missile',
          steer: (m, step) => this.steer(m, step),
        }),
      );
    }
  }

  /** 진행 방향을 가장 가까운 적 쪽으로 turnRate만큼 돌린다. */
  private steer(m: Projectile, dt: number): void {
    const target = this.nearest(m);
    if (!target) return;
    const speed = Math.hypot(m.vx, m.vy);
    const cur = Math.atan2(m.vy, m.vx);
    const want = Math.atan2(target.y - m.y, target.x - m.x);
    let diff = want - cur;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    const maxTurn = num(this.def, 'turnRate') * dt;
    const a = cur + Math.max(-maxTurn, Math.min(maxTurn, diff));
    m.vx = Math.cos(a) * speed;
    m.vy = Math.sin(a) * speed;
  }

  private nearest(m: Projectile): Enemy | null {
    let best: Enemy | null = null;
    let bestD = Infinity;
    for (const e of this.ctx.world.enemies) {
      if (!e.alive || !e.inPlay) continue;
      const dd = (e.x - m.x) ** 2 + (e.y - m.y) ** 2;
      if (dd < bestD) {
        bestD = dd;
        best = e;
      }
    }
    return best;
  }
}
