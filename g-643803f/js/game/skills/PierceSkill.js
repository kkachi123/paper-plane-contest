import { num, str } from './ISkill.js';
/** 기본 탄이 세지고 적을 더 관통한다. 뚫을 때마다 조금씩 약해진다. */
export class PierceSkill {
    constructor(def, ctx) {
        this.def = def;
        this.ctx = ctx;
        this.level = 0;
        this.perLevel = num(def, 'perLevel');
        this.shape = str(def, 'shape');
    }
    onLevel(level) {
        if (this.level === 0)
            this.ctx.world.player.weapon.addModifier(this);
        this.level = level;
    }
    apply(specs) {
        return specs.map((s) => ({ ...s, damage: s.damage * (1 + num(this.def, 'damage')), shape: this.shape, fade: num(this.def, 'fade'), pierce: s.pierce + this.perLevel * this.level }));
    }
}
