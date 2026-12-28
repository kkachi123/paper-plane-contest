import { raise as def } from '../../config/flairs.js';
import { confetti } from '../fx/confetti.js';
/** 특수 능력을 키운 순간의 연출: 아이콘이 하얗게 달아올랐다가 별이 채워지며 펑 터진다. 시간과 세기만 계산한다. */
export class RaiseShow {
    constructor(fx, fxDef, width) {
        this.fx = fx;
        this.fxDef = fxDef;
        this.width = width;
        this.time = Infinity;
        /** 아직 터지지 않은 것 */
        this.burst = null;
    }
    /** 연달아 눌러도 처음부터 다시 보여 준다. */
    start(burst) {
        this.burst = burst;
        this.time = 0;
    }
    stop() {
        this.time = Infinity;
        this.burst = null;
    }
    update(dt) {
        this.time += dt;
        if (!this.burst || this.time < def.chargeSec)
            return;
        this.pop(this.burst);
        this.burst = null;
    }
    /** 아이콘을 덮는 하얀빛(0~1). */
    get white() {
        const { chargeSec, fadeSec } = def;
        return this.time < chargeSec ? this.time / chargeSec : Math.max(0, 1 - (this.time - chargeSec) / fadeSec);
    }
    /** 아이콘 크기 배율: 움츠렸다가 커지고 제 크기로 돌아온다. */
    get scale() {
        if (this.time < def.chargeSec)
            return 1 - def.squeeze * (this.time / def.chargeSec);
        return 1 + def.grow * this.settle;
    }
    /** 방금 채워진 별의 크기 배율. 터지기 전에는 0. */
    get star() {
        return this.time < def.chargeSec ? 0 : 1 + def.starGrow * this.settle;
    }
    get settle() {
        return Math.max(0, 1 - (this.time - def.chargeSec) / def.settleSec) ** 2;
    }
    pop({ at: { x, y }, grand }) {
        const { fx } = this;
        const n = grand ? def.grandMul : 1;
        for (let i = 0; i < 2; i++)
            fx.add({ kind: 'ring', x, y, size: def.ring * (1 - i * 0.25), color: def.colors[i], sec: 0.35 + i * 0.1 });
        for (let i = 0; i < def.stars * n; i++)
            fx.burst(def.speed * (0.5 + Math.random()), { kind: i % 2 ? 'star' : 'flare', x, y, size: def.starSize * (0.7 + Math.random() * 0.6), color: def.colors[i % def.colors.length], sec: 0.4 + Math.random() * 0.4 });
        if (grand)
            confetti(fx, this.fxDef, this.width);
    }
}
