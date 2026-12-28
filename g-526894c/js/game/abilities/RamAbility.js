import { Rammer } from '../components/Rammer.js';
import { num } from './IAbility.js';
/** 일정 간격마다 저절로 질주한다. 질주가 길어지고, 질주하는 동안 다치지 않으며 부딪힌 적을 들이받는다. */
export class RamAbility {
    constructor(def, ctx) {
        this.def = def;
        this.ctx = ctx;
        this.left = 0;
        this.rammer = new Rammer(ctx.world, ctx.combat);
        this.wait = num(def, 'interval');
        ctx.stats.bonusDashSec += num(def, 'extraSec');
        ctx.events.on('dashed', ({ sec }) => {
            this.left = sec;
            this.wait = num(def, 'interval');
            this.rammer.start();
            ctx.world.player.health.protect(sec);
            ctx.events.emit('shielded', { sec });
        });
    }
    update(dt) {
        this.wait -= dt;
        if (this.wait <= 0)
            this.ctx.cruise.dash();
        if (this.left <= 0)
            return;
        this.left -= dt;
        this.rammer.strike(this.ctx.world.player, num(this.def, 'reach'), num(this.def, 'damage') * this.ctx.stats.damageMul);
    }
}
