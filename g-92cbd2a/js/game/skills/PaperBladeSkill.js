import { lerp } from '../../core/math.js';
import { num, str } from './ISkill.js';
import { PeriodicSkill } from './PeriodicSkill.js';
/** 종이 칼: 비행기 앞을 크게 벤다. 칼바람이 앞으로 나아가며 약해지므로 가까운 적일수록 아프다. */
export class PaperBladeSkill extends PeriodicSkill {
    release() {
        const { def: d, ctx: { world, events } } = this;
        const speed = num(d, 'speed');
        events.emit('swung', {});
        world.fire({
            x: world.player.x, y: world.player.y - num(d, 'ahead'), vx: 0, vy: -speed,
            damage: this.damage, radius: num(d, 'radius') + num(d, 'radiusPerLevel') * (this.level - 1),
            pierce: Infinity, shape: str(d, 'shape'), tag: 'tool', lastSec: num(d, 'range') / speed,
            steer: (m) => {
                m.power = lerp(1, num(d, 'farRatio'), m.spent);
            },
        });
    }
}
