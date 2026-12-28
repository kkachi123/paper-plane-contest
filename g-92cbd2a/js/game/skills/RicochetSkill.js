import { num } from './ISkill.js';
import { nearby } from './targeting.js';
/** 도탄: 힘을 다한 기본 탄이 옆의 적에게 한 번 튕긴다. 새 탄을 만들지 않고 맞힌 탄을 다시 날린다. 보스처럼 혼자 있어 튕길 곳이 없는 적은 조금 더 때린다. */
export class RicochetSkill {
    constructor(def, ctx) {
        this.def = def;
        this.ctx = ctx;
        this.level = 0;
        this.offs = [];
    }
    onLevel(level) {
        this.level = level;
        if (this.offs.length > 0)
            return;
        const { events, combat } = this.ctx;
        this.offs.push(events.on('projectileHit', ({ projectile: p, enemy }) => {
            if (this.fresh(p) && !this.next(p, enemy))
                combat.damageEnemy(enemy, p.damage * this.at('aloneRatio'));
        }), events.on('projectileSpent', ({ projectile: p, enemy }) => {
            const next = this.fresh(p) && this.next(p, enemy);
            if (next)
                this.bounce(p, next);
        }));
    }
    dispose() {
        for (const off of this.offs)
            off();
    }
    /** 아직 튕기지 않은 기본 탄인지 */
    fresh(p) {
        return p.spec.tag === 'bullet' && p.bounced === 0;
    }
    /** 튕겨 갈 옆의 적 */
    next(p, hit) {
        return nearby(this.ctx.world, p, Infinity, num(this.def, 'reach'), hit).find((e) => !p.hasHit(e.id));
    }
    bounce(p, next) {
        const away = Math.hypot(next.x - p.x, next.y - p.y) || 1;
        const speed = num(this.def, 'speed');
        p.bounce(((next.x - p.x) / away) * speed, ((next.y - p.y) / away) * speed, this.at('damageRatio'));
    }
    at(key) {
        return num(this.def, key) + num(this.def, `${key}PerLevel`) * (this.level - 1);
    }
}
