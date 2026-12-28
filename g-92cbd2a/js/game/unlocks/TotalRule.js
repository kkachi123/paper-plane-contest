import { num } from './IUnlockRule.js';
/** 지금까지 쌓인 기록 하나가 amount에 닿기. 여러 판에 걸쳐 채운다. */
export class TotalRule {
    constructor(def, unit, read) {
        this.unit = unit;
        this.read = read;
        this.amount = num(def, 'amount');
    }
    isMet(ctx) {
        return this.read(ctx) >= this.amount;
    }
    progress(ctx) {
        return { unit: this.unit, value: Math.min(this.amount, this.read(ctx)), goal: this.amount };
    }
}
