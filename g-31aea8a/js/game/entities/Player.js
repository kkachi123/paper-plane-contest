import { clamp } from '../../core/math.js';
import { Health } from '../components/Health.js';
import { Entity } from './Entity.js';
export class Player extends Entity {
    constructor(x, y, def, weapon, stats) {
        super(x, y, def.radius);
        this.def = def;
        this.weapon = weapon;
        this.stats = stats;
        this.health = new Health(this.maxHp, () => this.def.invincibleSec + this.stats.bonusInvincibleSec);
    }
    get hp() {
        return this.health.hp;
    }
    /** 기본 최대 체력 + 스킬로 늘어난 만큼. */
    get maxHp() {
        return this.def.maxHp + this.stats.bonusMaxHp;
    }
    /**
     * 손가락 이동량만큼 움직인다(상대 이동이라 손가락이 기체를 가리지 않는다).
     * 세로 감도가 0이면 좌우로만 움직인다.
     */
    moveBy(delta, bounds) {
        const d = this.def;
        this.x = clamp(this.x + delta.x * d.dragSensitivity, d.edgePadding, bounds.width - d.edgePadding);
        const top = bounds.height * d.moveTopRatio;
        const bottom = bounds.height - d.bottomPadding;
        this.y = clamp(this.y + delta.y * d.dragSensitivity * d.verticalSensitivity, Math.min(top, bottom), bottom);
    }
    takeDamage(amount) {
        if (!this.alive || !this.health.takeDamage(amount))
            return false;
        if (this.health.isDead)
            this.alive = false;
        return true;
    }
    update(dt) {
        this.radius = this.def.radius;
        this.health.update(dt);
    }
}
