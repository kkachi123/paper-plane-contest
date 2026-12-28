import { dust } from '../../config/flairs.js';
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
/** 능력을 키운 비행기 뒤로 흩날리는 조각. 비행 중에도, 꾸미기 화면에서도 쓴다. */
export class FlairDust {
    constructor(fx) {
        this.fx = fx;
        this.due = 0;
    }
    /** scale은 비행기를 크게 보여 줄 때의 배율 */
    update(dt, plane, { dust: d }, scale = 1) {
        if (!d)
            return;
        this.due += dt * d.perSec;
        while (this.due >= 1) {
            this.due--;
            this.fx.add({
                kind: d.kind, x: plane.x + (Math.random() - 0.5) * dust.spreadX * scale, y: plane.y + dust.behind * scale, vx: (Math.random() - 0.5) * dust.driftX, vy: dust.speed * (0.7 + Math.random() * 0.6),
                size: d.size * scale * (0.6 + Math.random() * 0.8), color: pick(d.colors), sec: dust.sec * (0.7 + Math.random() * 0.6),
            });
        }
    }
}
