import { Entity } from './Entity.js';
import { Health } from '../components/Health.js';
let nextId = 1;
export class Enemy extends Entity {
    constructor(x, y, def, move, hitDef, mul, 
    /** 쏘는 적만 가진다 */
    arsenal, 
    /** 기체(이동 패턴이 쫓을 대상) */
    target) {
        super(x, y, def.radius);
        this.def = def;
        this.move = move;
        this.hitDef = hitDef;
        this.mul = mul;
        this.arsenal = arsenal;
        this.target = target;
        this.id = nextId++;
        this.age = 0;
        /** 화면에 들어온 뒤 지난 시간(초) */
        this.shownFor = 0;
        this.warning = null;
        this.flash = 0;
        /** 얼어 있는 남은 시간, 그동안 느려지는 비율과 더 아픈 비율 */
        this.ice = { left: 0, slow: 0, weak: 0 };
        /** 아래로 빠져나갔는지(처치와 구분) */
        this.escaped = false;
        this.maxHp = def.hp * mul.hpMul;
        this.health = new Health(this.maxHp);
        this.speed = def.speed * mul.speedMul;
    }
    get hp() {
        return this.health.hp;
    }
    /** 남은 체력 비율(0~1) */
    get hpRatio() {
        return Math.max(0, this.health.hp / this.maxHp);
    }
    /** 발사 빠르기. 바퀴가 쌓일수록, 체력이 얼마 남지 않은 보스일수록 빨라진다 */
    get tempo() {
        const { rage } = this.def;
        return this.pace * this.mul.fireRateMul * (rage && this.hpRatio < rage.below ? rage.rate : 1);
    }
    /** 얼어서 느려진 빠르기. 1이 제 속도 */
    get pace() {
        return this.isChilled ? 1 - this.ice.slow : 1;
    }
    get isChilled() {
        return this.ice.left > 0;
    }
    /** sec초 동안 slow만큼 느려지고 weak만큼 더 아프게 맞는다. 겹치면 센 쪽을 따른다. 보스는 절반만 느려진다. */
    chill(sec, slow, weak) {
        const now = this.isChilled ? this.ice : { left: 0, slow: 0, weak: 0 };
        this.ice = { left: Math.max(now.left, sec), slow: Math.max(now.slow, this.tier === 'boss' ? slow * this.hitDef.bossChill : slow), weak: Math.max(now.weak, weak) };
    }
    /** 방금 맞아서 번쩍이는 중인지 */
    get isFlashing() {
        return this.flash > 0;
    }
    /** 판 안에 들어왔는지. 화면 밖에 있는 동안은 맞지도 때리지도 않는다 */
    get inPlay() {
        return this.y >= -this.radius;
    }
    /** 쏘려고 기운을 모은 정도(0~1) */
    get gathering() {
        return this.inPlay ? (this.arsenal?.gathering ?? 0) : 0;
    }
    get tier() {
        return this.def.tier ?? 'normal';
    }
    /** 보스가 막 들어서 자리를 잡는 중인지. 이동안은 다치지 않는다 */
    get entering() {
        return this.tier === 'boss' && this.shownFor < this.hitDef.bossEntrySec;
    }
    takeDamage(amount) {
        if (!this.alive || this.entering || !this.health.takeDamage(this.isChilled ? amount * (1 + this.ice.weak) : amount))
            return false;
        this.flash = this.hitDef.enemyFlashSec;
        if (this.health.isDead)
            this.alive = false;
        return true;
    }
    update(realDt, bounds) {
        this.ice.left -= realDt;
        if (this.inPlay)
            this.shownFor += realDt;
        this.flash = Math.max(0, this.flash - realDt);
        const dt = realDt * this.pace;
        this.age += dt;
        this.move.update(this, dt, { target: this.target, width: bounds.width, height: bounds.height });
        if (this.y > bounds.height + this.radius * 2) {
            this.escaped = true;
            this.alive = false;
        }
    }
}
