import type { BehaviorDef } from '../../config/types.js';
import type { ProjectileSpec } from '../entities/Projectile.js';
import type { IProjectileModifier } from '../weapons/IProjectileModifier.js';
import { num, str, type ISkill, type SkillContext } from './ISkill.js';

/** 기본 탄에 맞은 적을 얼려 느리게 하고, 그동안 더 아프게 맞게 한다. */
export class IceSkill implements ISkill, IProjectileModifier {
  private level = 0;

  constructor(
    readonly def: BehaviorDef,
    private readonly ctx: SkillContext,
  ) {}

  onLevel(level: number): void {
    if (this.level === 0) {
      this.ctx.world.player.weapon.addModifier(this);
      this.ctx.events.on('projectileHit', ({ projectile, enemy }) => {
        if (projectile.spec.tag === 'bullet') this.ctx.combat.chill(enemy, num(this.def, 'sec'), this.at('slow'), this.at('weak'));
      });
    }
    this.level = level;
  }

  apply(specs: ProjectileSpec[]): ProjectileSpec[] {
    return specs.map((s) => ({ ...s, shape: str(this.def, 'shape') }));
  }

  private at(key: string): number {
    return num(this.def, key) + num(this.def, `${key}PerLevel`) * (this.level - 1);
  }
}
