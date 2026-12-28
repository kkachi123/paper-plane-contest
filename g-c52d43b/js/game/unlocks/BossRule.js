import { num } from './IUnlockRule.js';
/** 한 판에서 order번째 보스를 이긴 순간의 기록을 보는 규칙들의 공통 부분. 그 보스를 이기지 못한 판은 언제나 거짓이다. */
export class BossRule {
    constructor(def) {
        this.def = def;
        this.order = num(def, 'order');
    }
    isMet({ run }) {
        const boss = run.bosses[this.order - 1];
        return boss !== undefined && this.accepts(boss);
    }
}
/** order번째 보스까지 모두 이기기. 다가간 정도는 최고 거리로 보여 준다(meters는 그 보스가 있는 거리) */
export class ClearBossRule extends BossRule {
    progress({ best }) {
        const goal = num(this.def, 'meters');
        return { unit: 'meters', value: Math.min(goal, best.value), goal };
    }
    accepts() {
        return true;
    }
}
/** order번째 보스를 이길 때까지의 값 하나가 most를 넘지 않기. 시간, 맞은 횟수, 보스전에서 맞은 횟수가 이 규칙을 쓴다. */
export class AtMostRule extends BossRule {
    constructor(def, field, unit) {
        super(def);
        this.field = field;
        this.unit = unit;
        this.most = num(def, 'most');
    }
    progress({ marks }) {
        const mark = marks.at(this.order);
        return mark ? { unit: this.unit, value: mark[this.field], goal: this.most } : null;
    }
    accepts(boss) {
        return boss[this.field] <= this.most;
    }
}
