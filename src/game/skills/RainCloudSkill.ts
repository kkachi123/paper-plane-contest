import type { Projectile } from '../entities/Projectile.js';
import { num, str } from './ISkill.js';
import { PeriodicSkill } from './PeriodicSkill.js';
import { crowded } from './targeting.js';

/** 먹구름: 적이 몰린 곳 위에 떠서 비를 뿌린다. 비가 내리는 세로 구역 안의 적을 계속 조금씩 때린다. */
export class RainCloudSkill extends PeriodicSkill {
  protected release(): void {
    const { def: d, ctx: { world } } = this;
    const radius = num(d, 'halfWidth') + num(d, 'halfWidthPerLevel') * (this.level - 1);
    const [at] = crowded(world, radius, 1);
    if (!at) return;
    const every = num(d, 'hitEverySec');
    let wait = every;
    world.fire({
      x: Math.max(radius * 0.7, Math.min(world.bounds.width - radius * 0.7, at.x)), y: Math.max(num(d, 'top'), at.y - num(d, 'lift')), vx: 0, vy: 0,
      damage: this.damage, radius, pierce: Infinity, shape: str(d, 'shape'), tag: 'tool',
      hollow: true, reach: num(d, 'rain'), lastSec: num(d, 'lastSec') + num(d, 'lastSecPerLevel') * (this.level - 1),
      steer: (m, dt) => {
        wait -= dt;
        if (wait > 0) return;
        wait += every;
        this.pour(m, num(d, 'rain'));
      },
    });
  }

  private pour(m: Projectile, rain: number): void {
    const { world, combat } = this.ctx;
    for (const e of world.enemies) if (e.alive && e.inPlay && Math.abs(e.x - m.x) < m.radius + e.radius * 0.5 && e.y > m.y && e.y < m.y + rain) combat.damageEnemy(e, m.damage);
  }
}
