import type { BehaviorDef } from '../../config/types.js';
import { num, str, type SkillContext } from './ISkill.js';
import { PeriodicSkill } from './PeriodicSkill.js';
import { anyOf } from './targeting.js';

/** 우박: 적의 머리 위로 얼음덩이가 떨어져 깨지며 둘레의 적까지 때린다. */
export class HailSkill extends PeriodicSkill {
  constructor(def: BehaviorDef, ctx: SkillContext) {
    super(def, ctx);
    ctx.events.on('projectileSpent', ({ projectile: p, enemy }) => {
      if (p.spec.shape !== str(def, 'shape')) return;
      const reach = num(def, 'reach');
      ctx.events.emit('splashed', { x: p.x, y: p.y, reach, style: 'ice' });
      ctx.combat.blast(ctx.world.enemies, p, reach, p.damage, enemy.id);
    });
  }

  protected release(): void {
    const { def: d, ctx: { world } } = this;
    const radius = num(d, 'radius');
    anyOf(world, num(d, 'count') * this.level).forEach((e, i) => {
      // 한꺼번에 떨어지지 않게 위쪽에서 조금씩 어긋나 출발한다
      world.fire({ x: e.x, y: -radius - (i % 3) * num(d, 'stagger'), vx: 0, vy: num(d, 'speed'), damage: this.damage, radius, pierce: 0, shape: str(d, 'shape'), tag: 'tool' });
    });
  }
}
