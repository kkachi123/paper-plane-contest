import { num } from './IUnlockRule.js';
/** 도감을 percent%까지 채우기. 진행도도 퍼센트로 보여 준다. */
export class DexShareRule {
    constructor(def) {
        this.percent = num(def, 'percent');
    }
    isMet(ctx) {
        return this.share(ctx) >= this.percent;
    }
    progress(ctx) {
        return { unit: 'share', value: Math.min(this.percent, this.share(ctx)), goal: this.percent };
    }
    share({ dex }) {
        return Math.floor((dex.count * 100) / dex.total);
    }
}
