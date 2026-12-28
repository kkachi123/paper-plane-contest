import { clamp } from '../../core/math.js';
import { param } from './IMovePattern.js';
/** 내려오면서 기체 쪽으로 천천히 옆걸음친다. */
export class Chase {
    constructor(params) {
        this.sideSpeed = param(params, 'sideSpeed');
    }
    update(m, dt, { target }) {
        m.y += m.speed * dt;
        if (m.y < target.y)
            m.x += clamp(target.x - m.x, -this.sideSpeed * dt, this.sideSpeed * dt);
    }
}
