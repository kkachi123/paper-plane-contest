import { clamp, lerp } from '../../core/math.js';
/** 기세(0~1). 맞지 않고 나는 동안 차오르고, 맞으면 크게 잃는다. 기세만큼 초속이 매끄럽게 오르고, 단계마다 색과 불꽃이 달라진다. */
export class MomentumSystem {
    constructor(events, def, 
    /** 기세가 가득 찼을 때 처음 속도에 곱하는 배율 */
    top) {
        this.events = events;
        this.def = def;
        this.top = top;
        this.value = 0;
        /** 지금 단계. 0이면 아직 오르지 않았다 */
        this.stage = 0;
        /** 속도에 드러난 기세 */
        this.felt = 0;
        events.on('enemyKilled', () => this.gain(def.rise.perKill));
        events.on('playerHit', () => this.lose());
    }
    /** pace로 날 때 기세까지 더한 배율 */
    reach(pace) {
        return lerp(pace, Math.max(pace, this.top), this.felt);
    }
    /** 속도에 드러난 기세(0~1) */
    get fill() {
        return this.felt;
    }
    get wind() {
        return this.def.wind * this.felt;
    }
    /** 적 하나의 경험치에 곱하는 값 */
    get xpMul() {
        const { slow, fast } = this.def.xpMul;
        return lerp(slow, fast, this.felt);
    }
    /** 지금 단계의 정의. 아직 오르지 않았으면 undefined */
    get current() {
        return this.def.stages[this.stage - 1];
    }
    /** calm이면 보스전처럼 거리가 멈춘 때라 저절로 오르지 않는다. */
    update(dt, calm) {
        if (!calm)
            this.gain(this.def.rise.perSec * dt);
        this.felt += (this.value - this.felt) * Math.min(1, dt / this.def.easeSec);
    }
    gain(amount) {
        this.value = clamp(this.value + amount, 0, 1);
        const { stages } = this.def;
        const reached = stages.filter((s) => this.value >= s.at).length;
        if (reached <= this.stage)
            return;
        this.stage = reached;
        this.events.emit('momentumRaised', { stage: reached, top: reached === stages.length, color: stages[reached - 1].color });
    }
    lose() {
        const { stages, hold, hitLoss, noticeLoss } = this.def;
        const lost = this.value * hitLoss;
        this.value -= lost;
        // 숫자가 뚝 떨어지게 바로 맞춘다
        this.felt = Math.min(this.felt, this.value);
        while (this.stage > 0 && this.value < stages[this.stage - 1].at - hold)
            this.stage--;
        if (lost > noticeLoss)
            this.events.emit('momentumBroken', {});
    }
}
