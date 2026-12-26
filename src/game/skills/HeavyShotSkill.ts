import type { BehaviorDef } from '../../config/types.js';
import type { ProjectileSpec } from '../entities/Projectile.js';
import type { IProjectileModifier } from '../weapons/IProjectileModifier.js';
import { num, type ISkill, type SkillContext } from './ISkill.js';

/** 뭉치탄: 기본 탄이 커지고 세진다. 탄의 수는 늘지 않는다. */
export class HeavyShotSkill implements ISkill, IProjectileModifier {
  private level = 0;

  constructor(
    readonly def: BehaviorDef,
    private readonly ctx: SkillContext,
  ) {}

  onLevel(level: number): void {
    if (this.level === 0) this.ctx.world.player.weapon.addModifier(this);
    this.level = level;
  }

  apply(specs: ProjectileSpec[]): ProjectileSpec[] {
    const size = this.grown('radius');
    return specs.map((s) => ({ ...s, damage: s.damage * this.grown('damage'), radius: s.radius * size, scale: size }));
  }

  private grown(key: string): number {
    return 1 + num(this.def, key) + num(this.def, `${key}PerLevel`) * (this.level - 1);
  }
}
