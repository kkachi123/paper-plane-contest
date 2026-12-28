import { num, str } from './ISkill.js';
import { PeriodicSkill } from './PeriodicSkill.js';
import { rearmEvery } from './rearmEvery.js';
/** 좌우로 흔들리며 천천히 올라가는 회오리. 닿아 있는 적을 계속 때린다. 단계마다 커지고 세진다. */
export class TornadoSkill extends PeriodicSkill {
    release() {
        const { def: d, ctx: { world, stats } } = this;
        const again = rearmEvery(num(d, 'hitEverySec'));
        let age = 0;
        world.fire({
            x: world.player.x, y: world.player.y - 20, vx: 0, vy: -num(d, 'speed'),
            damage: (num(d, 'damage') + num(d, 'damagePerLevel') * (this.level - 1)) * stats.damageMul,
            radius: num(d, 'radius') + num(d, 'radiusPerLevel') * (this.level - 1),
            pierce: Infinity, shape: str(d, 'shape'), tag: 'tool',
            steer: (m, dt) => {
                age += dt;
                m.vx = Math.cos(age * num(d, 'swaySpeed')) * num(d, 'sway');
                again(m, dt);
            },
        });
    }
}
