import { num } from './ISkill.js';
/** interval초마다 한 번씩 저절로 나가는 스킬의 공통 부분. 무엇을 내보내는지만 하위 클래스가 정한다. */
export class PeriodicSkill {
    constructor(def, ctx) {
        this.def = def;
        this.ctx = ctx;
        this.level = 0;
        this.timer = 0;
    }
    onLevel(level) {
        this.level = level;
    }
    update(dt) {
        this.timer -= dt;
        if (this.timer > 0)
            return;
        this.timer += this.interval;
        this.release();
    }
    /** params에 intervalPerLevel을 적으면 단계마다 그만큼 달라진다. */
    get interval() {
        const { intervalPerLevel: faster = 0 } = this.def.params;
        return num(this.def, 'interval') + Number(faster) * (this.level - 1);
    }
    /** params의 damage에 탄 피해 배율을 곱한 값 */
    get damage() {
        return num(this.def, 'damage') * this.ctx.stats.damageMul;
    }
}
