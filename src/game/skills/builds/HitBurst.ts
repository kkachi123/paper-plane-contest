import type { BehaviorDef } from '../../../config/types.js';
import type { Enemy } from '../../entities/Enemy.js';
import type { Projectile } from '../../entities/Projectile.js';
import { num, str, type ISkill, type SkillContext } from '../ISkill.js';
import { reshape } from '../reshape.js';

/** 기본 탄이 맞을 때마다 터지는 빌드 스킬의 공통 부분. 기본 탄의 모습이 바뀌고, 탄이 많아도 gapSec에 한 번만 터진다. */
export abstract class HitBurst implements ISkill {
  private wait = 0;
  private ready = false;

  constructor(
    readonly def: BehaviorDef,
    protected readonly ctx: SkillContext,
  ) {}

  onLevel(): void {
    if (this.ready) return;
    this.ready = true;
    this.start();
  }

  /** 켜질 때 한 번만 불린다. */
  protected start(): void {
    this.ctx.world.player.weapon.addModifier(reshape(str(this.def, 'shotShape')));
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
