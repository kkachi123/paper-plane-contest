import type { BehaviorDef } from '../../config/types.js';
import type { ProjectileSpec } from '../entities/Projectile.js';
import type { IProjectileModifier } from '../weapons/IProjectileModifier.js';
import { num, str, type ISkill, type SkillContext } from './ISkill.js';

/** 기본 탄이 세지고 적을 더 관통한다. 뚫을 때마다 조금씩 약해진다. */
export class PierceSkill implements ISkill, IProjectileModifier {
  private level = 0;
  private readonly perLevel: number;
  private readonly shape: string;

  constructor(
    readonly def: BehaviorDef,
    private readonly ctx: SkillContext,
  ) {
    this.perLevel = num(def, 'perLevel');
    this.shape = str(def, 'shape');
  }

  onLevel(level: number): void {
    if (this.level === 0) this.ctx.world.player.weapon.addModifier(this);
    this.level = level;
  }

  apply(specs: ProjectileSpec[]): ProjectileSpec[] {
    return specs.map((s) => ({ ...s, damage: s.damage * (1 + num(this.def, 'damage')), shape: this.shape, fade: num(this.def, 'fade'), pierce: s.pierce + this.perLevel * this.level }));
  }
}
