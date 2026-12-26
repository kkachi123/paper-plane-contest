import type { BehaviorDef } from '../../config/types.js';
import type { Enemy } from '../entities/Enemy.js';
import type { Projectile } from '../entities/Projectile.js';
import { num, type ISkill, type SkillContext } from './ISkill.js';
import { nearby } from './targeting.js';

/** 도탄: 힘을 다한 기본 탄이 옆의 적에게 튕긴다. 새 탄을 만들지 않고 맞힌 탄을 다시 날린다. 보스처럼 혼자 남아 튕길 곳이 없으면 그 적을 조금 더 때린다. */
export class RicochetSkill implements ISkill {
  private level = 0;
  private off: (() => void) | null = null;

  constructor(
    readonly def: BehaviorDef,
    private readonly ctx: SkillContext,
  ) {}

  onLevel(level: number): void {
    this.level = level;
    this.off ??= this.ctx.events.on('projectileSpent', ({ projectile, enemy }) => {
      if (projectile.spec.tag === 'bullet' && projectile.bounced < this.level) this.bounce(projectile, enemy);
    });
  }

  dispose(): void {
    this.off?.();
  }

  private bounce(p: Projectile, hit: Enemy): void {
    const next = nearby(this.ctx.world, p, Infinity, num(this.def, 'reach')).find((e) => !p.hasHit(e.id));
    if (!next) {
      if (p.bounced === 0 && hit.alive) this.ctx.combat.damageEnemy(hit, p.damage * num(this.def, 'aloneRatio') * this.level);
      return;
    }
    const away = Math.hypot(next.x - p.x, next.y - p.y) || 1;
    const speed = num(this.def, 'speed');
    p.bounce(((next.x - p.x) / away) * speed, ((next.y - p.y) / away) * speed, num(this.def, 'damageRatio'));
  }
}
