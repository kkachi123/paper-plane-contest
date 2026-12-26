import type { SkillDef } from '../../../config/types.js';
import type { ProjectileSpec } from '../../entities/Projectile.js';
import type { IProjectileModifier } from '../../weapons/IProjectileModifier.js';
import { DEG, num, type ISkill, type SkillContext } from '../ISkill.js';

/** 종이 폭풍: 부채꼴 바깥으로 양옆에 탄을 더 쏘고, 연사도 더 빨라진다. */
export class StormFusion implements ISkill, IProjectileModifier {
  constructor(
    readonly def: SkillDef,
    private readonly ctx: SkillContext,
  ) {}

  onLevel(): void {
    this.ctx.world.player.weapon.addModifier(this);
    this.ctx.stats.fireRateMul += num(this.def, 'fireRate');
  }

  apply(specs: ProjectileSpec[]): ProjectileSpec[] {
    const middle = specs[Math.floor(specs.length / 2)];
    const speed = Math.hypot(middle.vx, middle.vy);
    const sides = Array.from({ length: num(this.def, 'sides') }, (_, i) => (num(this.def, 'fromDeg') + num(this.def, 'stepDeg') * i) * DEG);
    return [...specs, ...sides.flatMap((a) => [-a, a]).map((a) => ({ ...middle, vx: Math.sin(a) * speed, vy: -Math.cos(a) * speed }))];
  }
}
