import { num, str } from '../ISkill.js';
import { reshape } from '../reshape.js';
/** 집중 사격: 기본 탄으로 같은 적을 이어서 맞힐수록 더 아프다. 단계가 오르면 쌓이는 한도가 는다. keepSec 동안 맞히지 못하면 처음부터 다시 쌓는다. 맞히던 적이 쓰러지면 쌓은 것의 carry만큼을 다음 적에게 이어 준다. */
export class Focus {
    constructor(def, ctx) {
        this.def = def;
        this.ctx = ctx;
        this.level = 0;
        this.time = 0;
        /** 다음 조준 표시를 띄울 수 있는 시각 */
        this.nextMark = 0;
        this.aims = new WeakMap();
        /** 마지막으로 맞힌 적 */
        this.last = null;
    }
    onLevel(level) {
        if (this.level === 0) {
            this.ctx.world.player.weapon.addModifier(reshape(str(this.def, 'shotShape')));
            this.ctx.events.on('projectileHit', ({ projectile, enemy }) => {
                if (projectile.spec.tag === 'bullet')
                    this.press(projectile, enemy);
            });
        }
        this.level = level;
    }
    update(dt) {
        this.time += dt;
    }
    press(p, enemy) {
        const { def: d, time } = this;
        const top = num(d, 'top') + num(d, 'topPerLevel') * (this.level - 1);
        const seen = this.aims.get(enemy);
        const hits = seen && time - seen.at < num(d, 'keepSec') ? seen.hits : this.handedOver(Math.ceil(top / num(d, 'perHit')));
        this.aims.set(enemy, { hits: hits + 1, at: time });
        this.last = enemy;
        const extra = Math.min(top, hits * num(d, 'perHit'));
        if (extra <= 0)
            return;
        if (time >= this.nextMark) {
            this.nextMark = time + num(d, 'markSec');
            this.ctx.events.emit('focused', { enemy, ratio: extra / top });
        }
        this.ctx.combat.damageEnemy(enemy, p.damage * extra);
    }
    /** 맞히던 적이 쓰러졌으면 다음 적에게 이어지는 횟수. full은 한도까지 쌓는 횟수 */
    handedOver(full) {
        if (!this.last || this.last.alive)
            return 0;
        return Math.floor(Math.min(full, this.aims.get(this.last)?.hits ?? 0) * num(this.def, 'carry'));
    }
}
