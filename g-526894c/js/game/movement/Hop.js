import { clamp } from '../../core/math.js';
import { param } from './IMovePattern.js';
/** 내려오다 멈칫하고 옆으로 휙 옮겨 가기를 되풀이한다. */
export class Hop {
    constructor(params) {
        this.timer = 0;
        this.goal = null;
        this.side = 1;
        this.everySec = param(params, 'everySec');
        this.reach = param(params, 'reach');
        this.dashSpeed = param(params, 'dashSpeed');
    }
    update(m, dt, { width }) {
        if (this.goal === null) {
            m.y += m.speed * dt;
            this.timer += dt;
            if (this.timer < this.everySec)
                return;
            this.timer = 0;
            // 벽에 가까우면 반대쪽으로 튄다
            if (m.x + this.side * this.reach > width - m.radius || m.x + this.side * this.reach < m.radius)
                this.side = -this.side;
            this.goal = clamp(m.x + this.side * this.reach, m.radius, width - m.radius);
            return;
        }
        const step = this.dashSpeed * dt;
        const left = this.goal - m.x;
        m.x += clamp(left, -step, step);
        if (Math.abs(left) > step)
            return;
        this.goal = null;
        this.side = -this.side;
    }
}
