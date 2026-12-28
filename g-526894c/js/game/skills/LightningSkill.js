import { num } from './ISkill.js';
import { PeriodicSkill } from './PeriodicSkill.js';
import { nearby } from './targeting.js';
/** 비행기와 가까운 적부터 하늘에서 번개가 떨어진다. 한 번에 같은 적에게는 perTarget줄기까지만 떨어진다. */
export class LightningSkill extends PeriodicSkill {
    release() {
        const { def: d, ctx: { world, events, combat } } = this;
        const most = num(d, 'strikes') * this.level;
        const targets = nearby(world, world.player, most);
        const count = Math.min(most, targets.length * num(d, 'perTarget'));
        for (let i = 0; i < count; i++) {
            const e = targets[i % targets.length];
            if (!e.alive)
                continue;
            events.emit('zapped', { path: [{ x: e.x + (Math.random() - 0.5) * 60, y: 0 }, { x: e.x, y: e.y }] });
            if (num(d, 'chillSec') > 0)
                combat.chill(e, num(d, 'chillSec'), num(d, 'slow'), num(d, 'weak'));
            combat.damageEnemy(e, this.damage);
        }
    }
}
