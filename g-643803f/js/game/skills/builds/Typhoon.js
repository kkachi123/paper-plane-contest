import { clamp } from '../../../core/math.js';
import { num, str } from '../ISkill.js';
import { PeriodicSkill } from '../PeriodicSkill.js';
import { rearmEvery } from '../rearmEvery.js';
/** 태풍 부메랑: 비행기를 중심으로 크게 돌며 닿는 적을 계속 때린다. */
export class Typhoon extends PeriodicSkill {
    release() {
        const { def: d, ctx: { world } } = this;
        for (const start of [0, Math.PI]) {
            const again = rearmEvery(num(d, 'hitEverySec'));
            let age = 0;
            world.fire({
                x: world.player.x, y: world.player.y, vx: 0, vy: 0,
                damage: this.damage, radius: num(d, 'radius'), pierce: Infinity, shape: str(d, 'shape'), tag: 'tool',
                steer: (m, dt) => {
                    age += dt;
                    if (age > num(d, 'lastSec'))
                        m.alive = false;
                    // 처음엔 벌어지고 끝날 때 돌아온다
                    const out = Math.min(1, age * 2, (num(d, 'lastSec') - age) * 2) * num(d, 'distance');
                    const a = start + age * num(d, 'turnSpeed');
                    const { player, bounds } = world;
                    const edge = num(d, 'edge');
                    m.vx = (clamp(player.x + Math.cos(a) * out, edge, bounds.width - edge) - m.x) / dt;
                    m.vy = (clamp(player.y - (out / num(d, 'distance')) * num(d, 'lift') + Math.sin(a) * out, edge, bounds.height - edge) - m.y) / dt;
                    again(m, dt);
                },
            });
        }
    }
}
