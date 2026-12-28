import { num, str } from '../ISkill.js';
import { reshape } from '../reshape.js';
/** 기본 탄이 맞을 때마다 터지는 빌드 스킬의 공통 부분. 기본 탄의 모습이 바뀌고, 탄이 많아도 gapSec에 한 번만 터진다. */
export class HitBurst {
    constructor(def, ctx) {
        this.def = def;
        this.ctx = ctx;
        this.wait = 0;
        this.ready = false;
    }
    onLevel() {
        if (this.ready)
            return;
        this.ready = true;
        this.start();
    }
    /** 켜질 때 한 번만 불린다. */
    start() {
        this.ctx.world.player.weapon.addModifier(reshape(str(this.def, 'shotShape')));
        this.ctx.events.on('projectileHit', ({ projectile, enemy }) => {
            if (projectile.spec.tag !== 'bullet' || this.wait > 0)
                return;
            this.wait = num(this.def, 'gapSec');
            this.burst(projectile, enemy);
        });
    }
    update(dt) {
        this.wait -= dt;
    }
}
