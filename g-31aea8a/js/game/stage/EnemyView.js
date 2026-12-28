import { look } from '../../config/look.js';
import { drawChargeLane } from './ChargeLaneView.js';
import { enemySprite } from './enemySprites.js';
import { oval, stamp } from './sprites.js';
const c = look.colors;
/** 적과 그림자, 엘리트의 빨간 고리, 돌진 예고. */
export class EnemyView {
    /** 돌진 예고. 땅에 깔린 것처럼 적과 비행기보다 먼저 그린다. */
    lanes(g, enemies) {
        for (const e of enemies)
            if (e.warning)
                drawChargeLane(g, e, e.warning);
    }
    shadows(g, enemies, strength) {
        const s = look.shadow;
        g.globalAlpha = s.alpha * strength;
        for (const e of enemies)
            oval(g, e.x + s.x, e.y + s.y, e.radius * s.scale, e.radius * s.scale * 0.8, s.color);
        g.globalAlpha = 1;
    }
    render(g, enemies, time) {
        for (const e of enemies) {
            if (e.tier === 'elite')
                this.ring(g, e, time);
            g.save();
            g.translate(e.x + this.shiver(e), e.y);
            g.rotate(Math.sin(e.age * 2.4) * 0.1);
            const draw = (tint, scale = 1, alpha = 1) => stamp(g, enemySprite(e.def.shape, e.radius, Math.sin(e.age * 20), e.tier, tint), 0, 0, scale, alpha);
            const scale = e.isFlashing ? look.hitScale[e.tier] : 1;
            draw(null, scale);
            if (e.isChilled)
                draw(look.chill.color, scale, look.chill.alpha[e.tier]);
            if (e.isFlashing)
                draw('#ffffff', scale, look.hitFlash[e.tier]);
            g.restore();
        }
    }
    /** 출발이 가까울수록 크게 떤다. */
    shiver({ warning }) {
        const s = look.lane.shiver;
        return warning ? Math.sin(warning.time * s.speed) * s.px * (warning.time / warning.sec) : 0;
    }
    ring(g, e, time) {
        const r = e.radius * 1.5 + Math.sin(time * 6) * 2;
        g.beginPath();
        g.arc(e.x, e.y, r, 0, Math.PI * 2);
        g.fillStyle = 'rgba(255,47,69,.16)';
        g.fill();
        g.strokeStyle = c.elite;
        g.lineWidth = 3;
        g.stroke();
    }
}
