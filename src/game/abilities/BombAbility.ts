import type { AbilityDef } from '../../config/closet.js';
import type { Enemy } from '../entities/Enemy.js';
import { num, str, type AbilityContext, type IAbility } from './IAbility.js';

/** 일정 간격마다 가장 튼튼한 적에게 큰 폭발탄을 쏜다. 적이 없으면 나타날 때까지 기다린다. 맞은 자리 둘레의 적이 모두 피해를 받는다. */
export class BombAbility implements IAbility {
  private timer: number;

  constructor(
    private readonly def: AbilityDef,
    private readonly ctx: AbilityContext,
  ) {
    this.timer = num(def, 'first');
    ctx.events.on('projectileHit', ({ projectile: p, enemy }) => {
      if (p.spec.tag === 'bomb') this.explode(p.x, p.y, enemy.id, p.damage);
    });
  }

  update(dt: number): void {
    this.timer -= dt;
    if (this.timer > 0) return;
    const target = this.toughest();
    if (!target) return;
    this.timer = num(this.def, 'interval');
    const { world, factory, stats, events } = this.ctx;
    const { player } = world;
    const shape = str(this.def, 'shape');
    const speed = num(this.def, 'speed');
    const away = Math.hypot(target.x - player.x, target.y - player.y) || 1;
    world.addProjectile(factory.createProjectile({
      x: player.x, y: player.y, vx: ((target.x - player.x) / away) * speed, vy: ((target.y - player.y) / away) * speed, damage: num(this.def, 'damage') * stats.damageMul, radius: num(this.def, 'radius'), pierce: 0, shape, tag: 'bomb',
    }));
    events.emit('bombFired', {});
  }

  private toughest(): Enemy | null {
    return this.ctx.world.enemies.reduce<Enemy | null>((best, e) => (e.alive && e.inPlay && (!best || e.hp > best.hp) ? e : best), null);
  }

  /** direct는 폭발탄에 직접 맞은 적. 그 피해는 탄이 준다 */
  private explode(x: number, y: number, direct: number, damage: number): void {
    const { world, combat, events } = this.ctx;
    const blast = num(this.def, 'blast');
    events.emit('exploded', { x, y, radius: blast });
    for (const e of world.enemies) {
      if (e.alive && e.inPlay && e.id !== direct && Math.hypot(e.x - x, e.y - y) < blast + e.radius) combat.damageEnemy(e, damage);
    }
  }
}
