import { param } from './IMovePattern.js';
/** 위쪽에서 잠깐 부르르 떨다가 점점 빠르게 떨어진다. */
export class Plunge {
    constructor(params) {
        this.waited = 0;
        this.fall = 0;
        this.stopY = param(params, 'stopY');
        this.waitSec = param(params, 'waitSec');
        this.acceleration = param(params, 'acceleration');
    }
    update(m, dt) {
        if (this.waited === 0 && m.y < this.stopY) {
            m.y += m.speed * dt;
            return;
        }
        this.waited += dt;
        if (this.waited < this.waitSec) {
            m.x += Math.sin(this.waited * 60) * 0.8;
            return;
        }
        this.fall += this.acceleration * dt;
        m.y += this.fall * dt;
    }
}
