import type { SkillDef } from '../../../config/types.js';
import type { Enemy } from '../../entities/Enemy.js';
import type { Projectile } from '../../entities/Projectile.js';
import { num, type ISkill, type SkillContext } from '../ISkill.js';

/** 기본 탄이 맞을 때마다 터지는 합체의 공통 부분. 탄이 많아도 gapSec에 한 번만 터진다. */
export abstract class HitFusion implements ISkill {
  private wait = 0;

  constructor(
    readonly def: SkillDef,
    protected readonly ctx: SkillContext,
  ) {}

  onLevel(): void {
    this.ctx.events.on('projectileHit', ({ projectile, enemy }) => {
      if (projectile.spec.tag !== 'bullet' || this.wait > 0) return;
      this.wait = num(this.def, 'gapSec');
      this.burst(projectile, enemy);
    });
  }

  update(dt: number): void {
    this.wait -= dt;
  }

  protected abstract burst(projectile: Projectile, enemy: Enemy): void;
}
