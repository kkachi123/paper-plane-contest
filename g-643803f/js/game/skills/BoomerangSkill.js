import { closeHit } from './closeHit.js';
import { DEG, fan, num, str } from './ISkill.js';
import { PeriodicSkill } from './PeriodicSkill.js';
/** 이 거리(px) 안으로 돌아오면 받은 것으로 친다 */
const CATCH = 24;
/** 돌아오려고 방향을 트는 세기 */
const PULL = 7;
/** 날아갔다가 손으로 돌아오는 부메랑. 갈 때와 올 때 한 번씩 때린다. */
export class BoomerangSkill extends PeriodicSkill {
    release() {
        const { def: d, ctx: { world } } = this;
        const speed = num(d, 'speed');
        for (const a of fan(this.level, num(d, 'spreadDeg') * 2 * DEG)) {
            let back = false;
            world.fire({
                x: world.player.x, y: world.player.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
                damage: this.damage, strike: closeHit(d, this.ctx), radius: num(d, 'radius'), pierce: Infinity, shape: str(d, 'shape'), tag: 'tool',
                steer: (m, dt) => {
                    if (!back && (m.travelled > num(d, 'range') || m.y < m.radius)) {
                        back = true;
                        m.rearm();
                    }
                    if (back)
                        this.comeHome(m, speed, dt);
                },
            });
        }
    }
    comeHome(m, speed, dt) {
        const { player } = this.ctx.world;
        const away = Math.hypot(player.x - m.x, player.y - m.y);
        if (away < CATCH)
            m.alive = false;
        const k = Math.min(1, PULL * dt);
        m.vx += (((player.x - m.x) / away) * speed - m.vx) * k;
        m.vy += (((player.y - m.y) / away) * speed - m.vy) * k;
    }
}
