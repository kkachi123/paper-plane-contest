import type { SkillDef } from '../../config/types.js';
import { DEG, num, str, type ISkill, type SkillContext } from './ISkill.js';

/** 기본 탄이 적에게 맞으면 작은 탄 여러 발로 갈라진다(갈라진 탄은 다시 갈라지지 않는다). */
export class SplitSkill implements ISkill {
  private level = 0;
  private off: (() => void) | null = null;

  constructor(
    readonly def: SkillDef,
    private readonly ctx: SkillContext,
  ) {}

  onLevel(level: number): void {
    this.level = level;
    this.off ??= this.ctx.events.on('projectileHit', ({ projectile, enemy }) => {
      if (projectile.spec.tag !== 'bullet') return;
      const d = this.def;
      const count = num(d, 'baseCount') + this.level;
      const spread = num(d, 'spreadDeg') * DEG;
      const speed = num(d, 'speed');
      for (let i = 0; i < count; i++) {
        const a = -Math.PI / 2 + (count === 1 ? 0 : (i / (count - 1) - 0.5) * spread * 2);
        this.ctx.world.addProjectile(
          this.ctx.factory.createProjectile({
            x: enemy.x,
            y: enemy.y,
            vx: Math.cos(a) * speed,
            vy: Math.sin(a) * speed,
            damage: projectile.damage * num(d, 'damageRatio'),
            radius: projectile.radius * num(d, 'radiusRatio'),
            pierce: 0,
            shape: str(d, 'shape'),
            tag: 'fragment',
            ignoreId: enemy.id,
          }),
        );
      }
    });
  }

  dispose(): void {
    this.off?.();
  }
}
