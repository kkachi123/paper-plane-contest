import { lerp } from '../../core/math.js';
import { closeness } from './closeHit.js';
import { num, str } from './ISkill.js';
import { PeriodicSkill } from './PeriodicSkill.js';
import { crowded } from './targeting.js';
/** 물풍선: 적이 몰린 곳으로 던져 크게 터뜨린다. 날아가는 동안에는 적의 머리 위를 넘어간다. */
export class WaterBalloonSkill extends PeriodicSkill {
    release() {
        const { def: d, ctx: { world } } = this;
        const reach = num(d, 'reach') + num(d, 'reachPerLevel') * (this.level - 1);
        for (const target of crowded(world, reach, this.level))
            this.toss(target, reach);
    }
    toss(target, reach) {
        const { def: d, ctx: { world, combat, events } } = this;
        const from = { x: world.player.x, y: world.player.y - 16 };
        let to = { x: target.x, y: target.y };
        world.fire({
            ...from, vx: 0, vy: 0, damage: this.damage, radius: num(d, 'radius'), pierce: 0, shape: str(d, 'shape'), tag: 'tool', hollow: true, lastSec: num(d, 'flySec'),
            steer: (m) => {
                if (target.alive)
                    to = { x: target.x, y: target.y };
                m.x = lerp(from.x, to.x, m.spent);
                m.y = lerp(from.y, to.y, m.spent) - Math.sin(m.spent * Math.PI) * num(d, 'arc');
                if (m.spent < 1)
                    return;
                events.emit('splashed', { ...to, reach, style: 'water' });
                combat.blast(world.enemies, to, reach, m.damage * closeness(d, this.ctx, to));
            },
        });
    }
}
