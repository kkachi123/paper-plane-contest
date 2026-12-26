import { num } from './ISkill.js';
import { PeriodicSkill } from './PeriodicSkill.js';
import { nearby } from './targeting.js';

/** 비행기와 가까운 적부터 하늘에서 번개가 떨어진다. 적이 줄기보다 적으면 남은 줄기는 같은 적에게 다시 떨어진다. */
export class LightningSkill extends PeriodicSkill {
  protected release(): void {
    const { def: d, ctx: { world, events, combat } } = this;
    const count = num(d, 'strikes') * this.level;
    const targets = nearby(world, world.player, count);
    for (let i = 0; i < count && targets.length > 0; i++) {
      const e = targets[i % targets.length];
      if (!e.alive) continue;
      events.emit('zapped', { path: [{ x: e.x + (Math.random() - 0.5) * 60, y: 0 }, { x: e.x, y: e.y }] });
      if (num(d, 'chillSec') > 0) e.chill(num(d, 'chillSec'), num(d, 'slow'), num(d, 'weak'));
      combat.damageEnemy(e, this.damage);
    }
  }
}
