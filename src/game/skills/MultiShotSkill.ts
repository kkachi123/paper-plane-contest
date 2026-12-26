import type { BehaviorDef } from '../../config/types.js';
import type { ProjectileSpec } from '../entities/Projectile.js';
import type { IProjectileModifier } from '../weapons/IProjectileModifier.js';
import { DEG, num, type ISkill, type SkillContext } from './ISkill.js';

/** 기본 탄을 단계+1발로 늘려 부채꼴로 쏜다. */
export class MultiShotSkill implements ISkill, IProjectileModifier {
  private level = 0;
  private readonly spread: number;

  constructor(
    readonly def: BehaviorDef,
    private readonly ctx: SkillContext,
  ) {
    this.spread = num(def, 'spreadDeg') * DEG;
  }

  onLevel(level: number): void {
    if (this.level === 0) this.ctx.world.player.weapon.addModifier(this);
    this.level = level;
  }

  apply(specs: ProjectileSpec[]): ProjectileSpec[] {
    const count = this.level + 1;
    return specs.flatMap((s) => {
      const speed = Math.hypot(s.vx, s.vy);
      const base = Math.atan2(s.vy, s.vx);
      return Array.from({ length: count }, (_, i) => {
        const a = base + (i - (count - 1) / 2) * this.spread;
        return { ...s, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed };
      });
    });
  }
}
