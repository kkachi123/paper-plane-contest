/**
 * 체력과 피격 후 무적 시간. 기체와 적이 함께 쓴다(DRY).
 * 유니티에서는 같은 이름의 컴포넌트(MonoBehaviour)로 옮긴다.
 */
export class Health {
    /** invincibleSec은 함수로 받아 조절 패널의 변경이 바로 반영되게 한다. */
    constructor(hp, invincibleSec = () => 0) {
        this.hp = hp;
        this.invincibleSec = invincibleSec;
        this.cooldown = 0;
        this.shield = 0;
        /** 있으면 다음 피해를 대신 막고 한 번만 불린다 */
        this.guard = null;
        /** 쓰러지는 순간 앞에서부터 하나씩 쓰인다. 돌려준 체력으로 다시 일어난다 */
        this.rescues = [];
    }
    get isDead() {
        return this.hp <= 0;
    }
    /** 남은 무적 시간(초). */
    get invincibleLeft() {
        return this.cooldown;
    }
    /** 피해를 받았으면 true(죽었거나 무적이면 false). */
    takeDamage(amount) {
        if (this.isDead || this.cooldown > 0 || this.shield > 0)
            return false;
        this.cooldown = this.invincibleSec();
        if (this.guard) {
            const block = this.guard;
            this.guard = null;
            block();
            return false;
        }
        this.hp -= amount;
        if (this.isDead)
            this.hp = this.rescues.shift()?.() ?? this.hp;
        return true;
    }
    /** 쓰러졌을 때 한 번 다시 일어날 기회를 더한다. 여러 개면 차례로 쓰인다. */
    addRescue(rise) {
        this.rescues.push(rise);
    }
    /** sec초 동안 다치지 않는다. 맞은 뒤의 무적과 따로 센다(깜빡이지 않는다). */
    protect(sec) {
        this.shield = Math.max(this.shield, sec);
    }
    /** 최대치를 넘지 않게 회복한다. */
    heal(amount, max) {
        this.hp = Math.min(max, this.hp + amount);
    }
    update(dt) {
        this.cooldown = Math.max(0, this.cooldown - dt);
        this.shield = Math.max(0, this.shield - dt);
    }
}
