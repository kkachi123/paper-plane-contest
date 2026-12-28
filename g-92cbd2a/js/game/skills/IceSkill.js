import { num, str } from './ISkill.js';
/** 기본 탄에 맞은 적을 얼려 느리게 하고, 그동안 더 아프게 맞게 한다. */
export class IceSkill {
    constructor(def, ctx) {
        this.def = def;
        this.ctx = ctx;
        this.level = 0;
    }
    onLevel(level) {
        if (this.level === 0) {
            this.ctx.world.player.weapon.addModifier(this);
            this.ctx.events.on('projectileHit', ({ projectile, enemy }) => {
                if (projectile.spec.tag === 'bullet')
                    this.ctx.combat.chill(enemy, num(this.def, 'sec'), this.at('slow'), this.at('weak'));
            });
        }
        this.level = level;
    }
    apply(specs) {
        return specs.map((s) => ({ ...s, shape: str(this.def, 'shape') }));
    }
    at(key) {
        return num(this.def, key) + num(this.def, `${key}PerLevel`) * (this.level - 1);
    }
}
