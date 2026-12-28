import { Entity } from './Entity.js';
/** 휘는 탄이 지나온 자리를 남기는 간격(px)과 개수 */
const TRAIL = { step: 8, count: 22 };
/** 날아가는 탄. 사라진 탄은 World가 거두어 launch로 다시 쏜다. */
export class Projectile extends Entity {
    constructor() {
        super(0, 0, 0);
        /** 쏜 뒤 날아온 거리(px) */
        this.travelled = 0;
        /** 쏜 뒤 지난 시간(초) */
        this.age = 0;
        /** 피해에 곱하는 값. 튕기거나 멀어지면 줄어든다 */
        this.power = 1;
        /** 다른 적에게 튕긴 횟수 */
        this.bounced = 0;
        /** 휘는 내 탄이 지나온 자리(가까운 것부터). 곧게 나는 탄은 비어 있다 */
        this.trail = [];
        this.vx = 0;
        this.vy = 0;
        this.pierceLeft = 0;
        /** 맞힌 횟수 */
        this.hits = 0;
        this.hitIds = new Set();
    }
    /** 새 탄으로 쏜다. 다시 쓰는 탄에 지난 값이 남지 않게 모두 채운다. */
    launch(spec) {
        this.spec = spec;
        this.alive = true;
        this.x = spec.x;
        this.y = spec.y;
        this.radius = spec.radius;
        this.travelled = this.age = this.bounced = 0;
        this.power = 1;
        this.trail.length = 0;
        this.hitIds.clear();
        this.vx = spec.vx;
        this.vy = spec.vy;
        this.pierceLeft = spec.pierce;
        this.hits = 0;
        if (spec.ignoreId !== undefined)
            this.hitIds.add(spec.ignoreId);
        return this;
    }
    get damage() {
        return this.spec.damage * this.power;
    }
    /** 수명 중 지난 비율(0~1). 수명이 없으면 0 */
    get spent() {
        return this.spec.lastSec ? Math.min(1, this.age / this.spec.lastSec) : 0;
    }
    get hostile() {
        return this.spec.hostile === true;
    }
    hasHit(id) {
        return this.hitIds.has(id);
    }
    /** 맞았을 때 호출. 관통 횟수가 남지 않았으면 사라진다. */
    onHit(id) {
        this.hitIds.add(id);
        if (this.hits++ > 0)
            this.power *= this.spec.fade ?? 1;
        if (this.pierceLeft > 0)
            this.pierceLeft--;
        else
            this.alive = false;
    }
    /** 이미 맞힌 적도 다시 맞힐 수 있게 한다. */
    rearm() {
        this.hitIds.clear();
    }
    /** 다 쓴 탄을 새 방향으로 다시 날린다. 이미 맞힌 적은 다시 맞히지 않는다. */
    bounce(vx, vy, keep) {
        this.alive = true;
        this.vx = vx;
        this.vy = vy;
        this.power *= keep;
        this.bounced++;
        this.travelled = 0;
    }
    update(dt, bounds) {
        this.age += dt;
        if (this.spec.steer) {
            this.spec.steer(this, dt);
            if (!this.hostile)
                this.mark();
        }
        this.travelled += Math.hypot(this.vx, this.vy) * dt;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        if (this.spec.lastSec !== undefined && this.age >= this.spec.lastSec)
            this.alive = false;
        const m = this.radius * 2;
        if (this.y < -m || this.y > bounds.height + m || this.x < -m || this.x > bounds.width + m)
            this.alive = false;
    }
    mark() {
        const [last] = this.trail;
        if (last && Math.hypot(last.x - this.x, last.y - this.y) < TRAIL.step)
            return;
        this.trail.unshift({ x: this.x, y: this.y });
        this.trail.length = Math.min(this.trail.length, TRAIL.count);
    }
}
