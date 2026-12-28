import { isStatKey } from '../PlayerStats.js';
import { num, str } from './ISkill.js';
/** 능력치 배율을 단계마다 올린다(화력 강화, 속사). 어떤 배율인지는 데이터가 정한다. */
export class StatBoostSkill {
    constructor(def, ctx) {
        this.def = def;
        this.ctx = ctx;
        const stat = str(def, 'stat');
        if (!isStatKey(stat))
            throw new Error(`Skill '${def.id}': unknown stat '${stat}'`);
        this.stat = stat;
        this.perLevel = num(def, 'perLevel');
    }
    /** 진화와 영구 강화가 올린 값을 지우지 않게, 덮어쓰지 않고 한 단계만큼 더한다. */
    onLevel() {
        this.ctx.stats[this.stat] += this.perLevel;
    }
}
