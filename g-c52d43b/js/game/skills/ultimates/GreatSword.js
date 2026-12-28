import { lerp } from '../../../core/math.js';
import { DEG, num, str } from '../ISkill.js';
import { Ultimate } from './Ultimate.js';
/** 거대 종이 검: 화면만 한 검이 비행기를 축으로 좌우를 번갈아 크게 벤다. */
export class GreatSword extends Ultimate {
    release() {
        const { def: d } = this;
        const half = num(d, 'halfDeg') * DEG;
        this.repeat(num(d, 'swings'), num(d, 'gapSec'), (i) => {
            const side = i % 2 ? 1 : -1;
            this.swing(-Math.PI / 2 + half * side, -Math.PI / 2 - half * side);
        });
    }
    swing(from, to) {
        const { def: d, ctx: { world, events } } = this;
        const { player } = world;
        const cut = new Set();
        events.emit('swung', {});
        // 크기가 1인 속도로 칼끝의 방향만 알린다. 자리는 늘 비행기를 따른다
        world.fire({
            x: player.x, y: player.y, vx: Math.cos(from), vy: Math.sin(from), damage: this.damage, radius: num(d, 'radius'), pierce: Infinity, shape: str(d, 'shape'), tag: 'tool',
            hollow: true, reach: num(d, 'length'), lastSec: num(d, 'swingSec'),
            steer: (m) => {
                const a = lerp(from, to, m.spent ** 2 * (3 - 2 * m.spent));
                Object.assign(m, { x: player.x, y: player.y, vx: Math.cos(a), vy: Math.sin(a) });
                for (const e of world.enemies) {
                    if (!e.alive || !e.inPlay || cut.has(e) || !this.passed(e, player, from, a))
                        continue;
                    cut.add(e);
                    this.hurt(e);
                }
            },
        });
    }
    /** from에서 출발한 칼날이 지금 a까지 오는 동안 적을 지났는지 */
    passed(e, axis, from, a) {
        const at = Math.atan2(e.y - axis.y, e.x - axis.x);
        return at >= Math.min(from, a) && at <= Math.max(from, a);
    }
}
