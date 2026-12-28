const LEVELS = 'upgrades';
const FAILS = 'upgradeFails';
/** level단계까지 오른 양을 모두 더한 값. */
export const gainAt = ({ steps }, level) => steps.slice(0, level).reduce((sum, s) => sum + s.gain, 0);
/** 영구 강화: 단계 저장, 가격과 확률, 강화 시도, 능력치 적용. 실패해도 단계는 내려가지 않는다. */
export class UpgradeService {
    constructor(defs, rule, storage, wallet, 
    /** 0~1 난수 */
    roll = Math.random) {
        this.defs = defs;
        this.rule = rule;
        this.storage = storage;
        this.wallet = wallet;
        this.roll = roll;
    }
    level(def) {
        return Math.min(def.steps.length, this.read(LEVELS, def));
    }
    /** 모든 강화의 단계를 더한 수. */
    get total() {
        return this.defs.reduce((sum, d) => sum + this.level(d), 0);
    }
    /** 다음 단계. 끝까지 올렸으면 null. */
    next(def) {
        return def.steps[this.level(def)] ?? null;
    }
    odds(def) {
        const step = this.next(def);
        if (!step)
            return null;
        const { chance: base } = step;
        const fails = this.read(FAILS, def);
        const sureIn = base >= 1 ? 1 : Math.max(1, Math.ceil(this.rule.sureAfter / base) - fails);
        const bonus = sureIn === 1 ? 1 - base : Math.min(1 - base, fails * base * this.rule.failBonus);
        return { base, bonus, sureIn };
    }
    canBuy(def) {
        const step = this.next(def);
        return step !== null && this.wallet.gold >= step.cost;
    }
    get anyAffordable() {
        return this.defs.some((d) => this.canBuy(d));
    }
    /** 골드를 내고 강화를 시도한다. 결과는 바로 저장한다. 골드가 모자라거나 끝까지 올렸으면 null. */
    attempt(def) {
        const step = this.next(def);
        const odds = this.odds(def);
        if (!step || !odds || !this.wallet.spend(step.cost))
            return null;
        const level = this.level(def);
        const success = this.roll() < odds.base + odds.bonus;
        this.write(FAILS, def, success ? 0 : this.read(FAILS, def) + 1);
        if (success)
            this.write(LEVELS, def, level + 1);
        return { def, success, step, level, odds };
    }
    /** 판을 시작할 때 강화한 만큼 능력치에 더한다. */
    applyTo(stats) {
        for (const d of this.defs)
            stats[d.stat] += gainAt(d, this.level(d));
    }
    /** 모두 끝까지 올린다(테스트용). */
    fill() {
        this.storage.set(LEVELS, Object.fromEntries(this.defs.map((d) => [d.id, d.steps.length])));
    }
    clear() {
        this.storage.remove(LEVELS);
        this.storage.remove(FAILS);
    }
    read(key, def) {
        return this.storage.get(key, {})[def.id] ?? 0;
    }
    write(key, def, value) {
        this.storage.set(key, { ...this.storage.get(key, {}), [def.id]: value });
    }
}
