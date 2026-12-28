import { ember } from '../../config/flairs.js';
import { FlairDust, pick } from './FlairDust.js';
import { confetti } from './confetti.js';
/** 능력을 키운 비행기가 흩날리는 것들: 뒤로 날리는 조각, 더 커진 폭발, 출발할 때의 색종이. */
export class FlairSystem {
    constructor(events, fx, flair, 
    /** 비행기의 위치(살아 있는 참조) */
    plane, def, width) {
        this.fx = fx;
        this.flair = flair;
        this.plane = plane;
        this.dust = new FlairDust(fx);
        if (flair.party)
            events.on('departed', () => confetti(fx, def, width));
        events.on('exploded', ({ x, y, radius }) => this.embers(x, y, radius, flair.embers ?? 0));
    }
    update(dt) {
        this.dust.update(dt, this.plane, this.flair);
    }
    embers(x, y, radius, count) {
        for (let i = 0; i < count; i++) {
            const smoke = i % 3 === 0;
            this.fx.burst(radius * (0.6 + Math.random() * 2), { kind: 'puff', x, y, size: ember.size * (0.6 + Math.random()), color: smoke ? ember.smoke : pick(ember.fire), sec: ember.sec * (smoke ? 1.5 : 1) * (0.7 + Math.random() * 0.6) });
        }
    }
}
