import { num, str } from './ISkill.js';
import { PeriodicSkill } from './PeriodicSkill.js';
import { nearest } from './targeting.js';
/** 먹구름: 비행기 앞쪽 위에 떠서 머물며 비를 뿌린다. 비가 내리는 세로 구역 안의 적을 계속 조금씩 때린다. */
export class RainCloudSkill extends PeriodicSkill {
    release() {
        const { def: d, ctx: { world } } = this;
        const radius = num(d, 'halfWidth') + num(d, 'halfWidthPerLevel') * (this.level - 1);
        const { player } = world;
        if (!nearest(world, player))
            return;
        const every = num(d, 'hitEverySec');
        let wait = every;
        world.fire({
            x: Math.max(radius * 0.7, Math.min(world.bounds.width - radius * 0.7, player.x)), y: Math.max(num(d, 'top'), player.y - num(d, 'ahead')), vx: 0, vy: 0,
            damage: this.damage, radius, pierce: Infinity, shape: str(d, 'shape'), tag: 'tool',
            hollow: true, reach: num(d, 'rain'), lastSec: num(d, 'lastSec') + num(d, 'lastSecPerLevel') * (this.level - 1),
            steer: (m, dt) => {
                wait -= dt;
                if (wait > 0)
                    return;
                wait += every;
                this.pour(m, num(d, 'rain'));
            },
        });
    }
    pour(m, rain) {
        const { def, ctx: { world, combat, events } } = this;
        const splash = num(def, 'splash');
        for (const e of world.enemies) {
            if (!e.alive || !e.inPlay || Math.abs(e.x - m.x) >= m.radius + e.radius * 0.5 || e.y <= m.y || e.y >= m.y + rain)
                continue;
            events.emit('splashed', { x: e.x, y: e.y - e.radius * 0.5, reach: e.radius * splash, style: 'rain' });
            combat.damageEnemy(e, m.damage);
        }
    }
}
