import { num } from './ISkill.js';
/** 뭉치탄: 기본 탄이 커지고 세진다. 탄의 수는 늘지 않는다. */
export class HeavyShotSkill {
    constructor(def, ctx) {
        this.def = def;
        this.ctx = ctx;
        this.level = 0;
    }
    onLevel(level) {
        if (this.level === 0)
            this.ctx.world.player.weapon.addModifier(this);
        this.level = level;
    }
    apply(specs) {
        const size = this.grown('radius');
        return specs.map((s) => ({ ...s, damage: s.damage * this.grown('damage'), radius: s.radius * size, scale: size }));
    }
    grown(key) {
        return 1 + num(this.def, key) + num(this.def, `${key}PerLevel`) * (this.level - 1);
    }
}
