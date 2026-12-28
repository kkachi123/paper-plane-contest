import { DEG, fan, num, str } from './ISkill.js';
/** 기본 탄이 적에게 맞으면 작은 탄으로 갈라지고, 단계마다 갈라진 탄이 세진다(갈라진 탄과 튕긴 탄은 갈라지지 않는다). */
export class SplitSkill {
    constructor(def, ctx) {
        this.def = def;
        this.ctx = ctx;
        this.level = 0;
        this.off = null;
    }
    onLevel(level) {
        this.level = level;
        this.off ?? (this.off = this.ctx.events.on('projectileHit', ({ projectile, enemy }) => {
            if (projectile.spec.tag !== 'bullet' || projectile.bounced > 0)
                return;
            const d = this.def;
            const count = num(d, 'count');
            const spread = num(d, 'spreadDeg') * 2 * DEG;
            const speed = num(d, 'speed');
            for (const a of fan(count, spread)) {
                this.ctx.world.fire({
                    x: enemy.x,
                    y: enemy.y,
                    vx: Math.cos(a) * speed,
                    vy: Math.sin(a) * speed,
                    damage: projectile.damage * (num(d, 'damageRatio') + num(d, 'damageRatioPerLevel') * (this.level - 1)),
                    radius: projectile.radius * num(d, 'radiusRatio'),
                    pierce: 0,
                    shape: str(d, 'shape'),
                    tag: 'fragment',
                    ignoreId: enemy.id,
                });
            }
        }));
    }
    dispose() {
        this.off?.();
    }
}
