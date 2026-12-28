import { num, str } from '../ISkill.js';
import { Ultimate } from './Ultimate.js';
/** 종이비행기 대군: 아이들이 던진 종이비행기 떼가 아래에서 위로 화면을 휩쓴다. */
export class PaperFleet extends Ultimate {
    release() {
        const { def: d, ctx: { world } } = this;
        const columns = num(d, 'columns');
        const radius = num(d, 'radius');
        this.repeat(num(d, 'rows'), num(d, 'gapSec'), (row) => {
            for (let i = 0; i < columns; i++) {
                // 줄마다 반 칸씩 어긋나 빈틈이 없다
                const x = ((i + 0.25 + (row % 2) * 0.5) / columns) * world.bounds.width;
                world.fire({ x, y: world.bounds.height + radius + Math.random() * 24, vx: (Math.random() - 0.5) * num(d, 'drift'), vy: -num(d, 'speed'), damage: this.damage, radius, pierce: Infinity, shape: str(d, 'shape'), tag: 'tool', strike: (e) => this.hurt(e) });
            }
        });
    }
}
