/** 적이 가진 공격 묶음. 하나면 그대로 쓰고, 여러 개면 switchSec마다 다음 공격으로 넘어간다. */
export class EnemyArsenal {
    constructor(guns, switchSec) {
        this.guns = guns;
        this.switchSec = switchSec;
        this.index = 0;
        this.held = 0;
    }
    get gathering() {
        return this.guns[this.index].gathering;
    }
    update(dt, from, target, fire) {
        this.held += dt;
        if (this.guns.length > 1 && this.held >= this.switchSec) {
            this.held = 0;
            this.index = (this.index + 1) % this.guns.length;
        }
        this.guns[this.index].update(dt, from, target, fire);
    }
}
