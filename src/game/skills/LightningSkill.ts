import { PeriodicSkill } from './PeriodicSkill.js';
import { nearby } from './targeting.js';

/** 비행기와 가까운 적부터 단계 수만큼 하늘에서 번개가 떨어진다. */
export class LightningSkill extends PeriodicSkill {
  protected release(): void {
    const { world, events, combat } = this.ctx;
    for (const e of nearby(world, world.player, this.level)) {
      events.emit('zapped', { path: [{ x: e.x + (Math.random() - 0.5) * 60, y: 0 }, { x: e.x, y: e.y }] });
      combat.damageEnemy(e, this.damage);
    }
  }
}
