import { closeHit } from '../closeHit.js';
import { num, str } from '../ISkill.js';
import { PeriodicSkill } from '../PeriodicSkill.js';
import { seek } from '../targeting.js';
/** 미사일 편대: 비행기 둘레를 돌던 구체가 튀어 나가 적을 쫓는다. */
export class Squadron extends PeriodicSkill {
    constructor() {
        super(...arguments);
        this.turn = 0;
    }
    release() {
        const { def: d, ctx: { world } } = this;
        const count = num(d, 'count') + num(d, 'countPerLevel') * (this.level - 1);
        const speed = num(d, 'speed');
        this.turn += 0.7;
        for (let i = 0; i < count; i++) {
            const a = this.turn + (i / count) * Math.PI * 2;
            world.fire({
                x: world.player.x + Math.cos(a) * num(d, 'distance'), y: world.player.y + Math.sin(a) * num(d, 'distance'),
                vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
                damage: this.damage, strike: closeHit(d, this.ctx), radius: num(d, 'radius'), pierce: 0, shape: str(d, 'shape'), tag: 'missile',
                steer: (m, dt) => seek(world, m, num(d, 'turnRate'), dt),
            });
        }
    }
}
