import { closeHit } from './closeHit.js';
import { DEG, fan, num, str } from './ISkill.js';
import { PeriodicSkill } from './PeriodicSkill.js';
import { seek } from './targeting.js';
/** 가장 가까운 적을 쫓는 미사일을 단계 수만큼 쏜다. */
export class HomingSkill extends PeriodicSkill {
    release() {
        const { def: d, ctx: { world } } = this;
        const speed = num(d, 'speed');
        for (const a of fan(this.level, num(d, 'spreadDeg') * 2 * DEG)) {
            world.fire({
                x: world.player.x, y: world.player.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
                damage: this.damage, strike: closeHit(d, this.ctx), radius: num(d, 'radius'), pierce: 0, shape: str(d, 'shape'), tag: 'missile',
                steer: (m, dt) => seek(world, m, num(d, 'turnRate'), dt),
            });
        }
    }
}
