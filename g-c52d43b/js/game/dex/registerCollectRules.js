const num = ({ kind, params }, key) => {
    const v = params[key];
    if (typeof v !== 'number' || !(v > 0))
        throw new Error(`Collect rule '${kind}': param '${key}' must be a positive number`);
    return v;
};
/** 만날 때마다 운을 시험하고, sure번째에는 반드시 등록된다. */
class LuckyRule {
    constructor(def) {
        this.sure = num(def, 'sure');
        this.chance = num(def, 'chance');
    }
    accepts(times, luck) {
        return times >= this.sure || luck < this.chance;
    }
}
/** 처음 얻으면 바로 등록된다. */
class FirstRule {
    constructor() {
        this.sure = 1;
    }
    accepts() {
        return true;
    }
}
/** 등록되는 규칙의 종류(kind). 새 규칙은 여기 한 줄을 더하고 config/dex.ts의 dexRules에 적는다. */
export const registerCollectRules = (rules) => {
    rules.register('lucky', (d) => new LuckyRule(d)).register('first', () => new FirstRule());
};
