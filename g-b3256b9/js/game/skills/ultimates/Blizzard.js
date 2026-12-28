import { circlesOverlap } from '../../../core/math.js';
import { num } from '../ISkill.js';
import { anyOf } from '../targeting.js';
import { Ultimate } from './Ultimate.js';
/** 천하제일 눈보라: 화면의 적이 모두 얼어붙고, 벼락이 차례로 떨어져 깨뜨린다. */
export class Blizzard extends Ultimate {
    release() {
        const { def: d, ctx: { world, events, combat } } = this;
        const sec = num(d, 'freezeSec');
        events.emit('blizzarded', { sec });
        const freeze = (left) => {
            for (const e of world.enemies)
                if (e.alive && e.inPlay)
                    combat.chill(e, left, num(d, 'slow'), num(d, 'weak'));
        };
        freeze(sec);
        const [strikes, gap, wait] = [num(d, 'strikes'), num(d, 'gapSec'), num(d, 'waitSec')];
        this.repeat(strikes, gap, (i) => {
            // 도중에 나타난 적도 함께 언다
            freeze(Math.max(gap, sec - wait - i * gap));
            const [at] = anyOf(world, 1);
            if (!at)
                return;
            const { x, y } = at;
            events.emit('zapped', { path: [{ x: x + (Math.random() - 0.5) * 70, y: 0 }, { x, y }] });
            events.emit('splashed', { x, y, reach: num(d, 'reach'), style: 'ice' });
            for (const e of world.enemies)
                if (e.alive && e.inPlay && circlesOverlap(x, y, num(d, 'reach'), e.x, e.y, e.radius))
                    this.hurt(e);
        }, wait);
    }
}
