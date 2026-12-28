import { param } from './IMovePattern.js';
/**
 * 정해진 높이까지 내려와 그 자리에서 좌우로 흔들리며 버틴다.
 * 아래로 지나가지 않으므로 쓰러뜨려야만 사라진다.
 */
export class Hold {
    constructor(params) {
        this.baseX = null;
        this.held = 0;
        this.stopY = param(params, 'stopY');
        this.sway = param(params, 'sway');
        this.swayFrequency = param(params, 'swayFrequency');
    }
    update(m, dt, _ctx) {
        this.baseX ?? (this.baseX = m.x);
        if (m.y < this.stopY) {
            m.y = Math.min(this.stopY, m.y + m.speed * dt);
            return;
        }
        this.held += dt;
        m.x = this.swayX();
    }
    swayX() {
        return (this.baseX ?? 0) + Math.sin(this.held * this.swayFrequency * Math.PI * 2) * this.sway;
    }
}
