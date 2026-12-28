import { circlesOverlap } from '../../core/math.js';
/** 들이받기: 몸에 닿은 적을 한 번 달릴 때 한 번씩만 때린다. */
export class Rammer {
    constructor(world, combat) {
        this.world = world;
        this.combat = combat;
        this.hit = new Set();
    }
    /** 새로 달리기 시작한다. 앞서 받은 적도 다시 받을 수 있다. */
    start() {
        this.hit.clear();
    }
    strike({ x, y }, reach, damage) {
        for (const e of this.world.enemies) {
            if (!e.alive || !e.inPlay || this.hit.has(e.id) || !circlesOverlap(x, y, reach, e.x, e.y, e.radius))
                continue;
            this.hit.add(e.id);
            this.combat.damageEnemy(e, damage);
        }
    }
}
