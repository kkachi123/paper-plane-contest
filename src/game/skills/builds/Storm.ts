import type { BehaviorDef } from '../../../config/types.js';
import type { IProjectileModifier } from '../../weapons/IProjectileModifier.js';
import type { ProjectileSpec } from '../../entities/Projectile.js';
import { DEG, num, type ISkill, type SkillContext } from '../ISkill.js';

/** 종이 폭풍: 부채꼴 바깥으로 양옆에 단계만큼 탄을 더 쏘고, 연사도 빨라진다. */
export class Storm implements ISkill, IProjectileModifier {
  private level = 0;

  constructor(
    readonly def: BehaviorDef,
    private readonly ctx: SkillContext,
  ) {}

  onLevel(level: number): void {
    if (this.level === 0) this.ctx.world.player.weapon.addModifier(this);
    this.level = level;
    if (level >= num(this.def, 'fireRateFrom')) this.ctx.stats.fireRateMul += num(this.def, 'fireRate');
  }

  apply(specs: ProjectileSpec[]): ProjectileSpec[] {
    const middle = specs[Math.floor(specs.length / 2)];
    const speed = Math.hypot(middle.vx, middle.vy);
    const sides = Array.from({ length: this.level }, (_, i) => (num(this.def, 'fromDeg') + num(this.def, 'stepDeg') * i) * DEG);
    return [...specs, ...sides.flatMap((a) => [-a, a]).map((a) => ({ ...middle, vx: Math.sin(a) * speed, vy: -Math.cos(a) * speed }))];
  }
}
