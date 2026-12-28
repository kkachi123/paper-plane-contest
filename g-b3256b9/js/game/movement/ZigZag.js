import { param } from './IMovePattern.js';
/** 좌우로 흔들리며 내려온다. */
export class ZigZag {
    constructor(params) {
        this.baseX = null;
        this.amplitude = param(params, 'amplitude');
        this.frequency = param(params, 'frequency');
    }
    update(m, dt) {
        this.baseX ?? (this.baseX = m.x);
        m.y += m.speed * dt;
        m.x = this.baseX + Math.sin(m.age * this.frequency) * this.amplitude;
    }
}
