import type { AbilityDef } from '../../config/closet.js';
import type { Enemy } from '../entities/Enemy.js';
import { num, str, type AbilityContext, type IAbility } from './IAbility.js';

/** 일정 간격마다 가장 튼튼한 적에게 큰 폭발탄을 쏜다. 여러 발이면 그다음으로 튼튼한 적에게도 나눠 쏜다. 적이 없으면 나타날 때까지 기다린다. 맞은 자리 둘레의 적이 모두 피해를 받는다. */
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
    const count = num(this.def, 'count');
    const targets = this.toughest(count);
    if (targets.length === 0) return;
    this.timer = num(this.def, 'interval');
    for (let i = 0; i < count; i++) this.shoot(targets[i % targets.length], (i - (count - 1) / 2) * num(this.def, 'gap'));
    this.ctx.events.emit('bombFired', {});
  }

  /** side는 비행기에서 옆으로 벌어진 거리 */
  private shoot(target: Enemy, side: number): void {
    const { world, stats } = this.ctx;
    const { y } = world.player;
    const x = world.player.x + side;
    const shape = str(this.def, 'shape');
    const speed = num(this.def, 'speed');
    const away = Math.hypot(target.x - x, target.y - y) || 1;
    world.fire({
      x, y, vx: ((target.x - x) / away) * speed, vy: ((target.y - y) / away) * speed, damage: num(this.def, 'damage') * stats.damageMul, radius: num(this.def, 'radius'), pierce: 0, shape, tag: 'bomb',
    });
  }

  private toughest(count: number): Enemy[] {
    return this.ctx.world.enemies.filter((e) => e.alive && e.inPlay).sort((a, b) => b.hp - a.hp).slice(0, count);
  }

  /** direct는 폭발탄에 직접 맞은 적. 그 피해는 탄이 준다 */
  private explode(x: number, y: number, direct: number, damage: number): void {
    const { world, combat, events } = this.ctx;
    const blast = num(this.def, 'blast');
    events.emit('exploded', { x, y, radius: blast });
    combat.blast(world.enemies, { x, y }, blast, damage, direct);
  }
}
