import type { Enemy } from '../../entities/Enemy.js';
import type { Projectile } from '../../entities/Projectile.js';
import { num, str } from '../ISkill.js';
import { HitBurst } from './HitBurst.js';

/** 눈꽃탄: 맞은 자리에서 눈꽃이 사방으로 터지고, 눈꽃에 맞은 적은 꽁꽁 언다. */
export class SnowBurst extends HitBurst {
  protected override start(): void {
    super.start();
    const { def: d } = this;
    this.ctx.events.on('projectileHit', ({ projectile, enemy }) => {
      if (projectile.spec.tag === 'fragment') this.ctx.combat.chill(enemy, num(d, 'sec'), num(d, 'slow'), num(d, 'weak'));
    });
  }

  protected burst(projectile: Projectile, enemy: Enemy): void {
    const { def: d } = this;
    const count = num(d, 'count');
    const speed = num(d, 'speed');
    this.ctx.events.emit('frosted', { x: enemy.x, y: enemy.y });
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      this.ctx.world.fire({
        x: enemy.x, y: enemy.y, vx: Math.sin(a) * speed, vy: -Math.cos(a) * speed,
        damage: projectile.damage * num(d, 'damageRatio'), radius: num(d, 'radius'), pierce: 0, shape: str(d, 'shape'), tag: 'fragment', ignoreId: enemy.id,
      });
    }
  }
}
