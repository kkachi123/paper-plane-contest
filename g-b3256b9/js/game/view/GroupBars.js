import { clamp } from '../../core/math.js';
import { label } from './label.js';
/** 분류마다 모은 점수. 한 칸이 빌드 스킬 한 단계다. */
export class GroupBars {
    constructor(theme, layout, 
    /** 한 단계에 드는 점수 */
    stagePoints) {
        this.theme = theme;
        this.layout = layout;
        this.stagePoints = stagePoints;
    }
    render(r, groups) {
        const { theme: t } = this;
        const { x, y, w, h, gap, cellGap, size, baseline, ...L } = this.layout().levelUp.groups;
        const nameW = Math.max(L.nameW, ...groups.map(({ def }) => r.measure(def.name, size) + L.nameGap));
        const each = (w - gap * (groups.length - 1)) / groups.length;
        groups.forEach(({ def, points }, i) => {
            const left = x + i * (each + gap);
            const stages = def.build.stages.length;
            const cell = (each - nameW - cellGap * (stages - 1)) / stages;
            label(r, t, def.name, left, y + baseline, size, { align: 'left', color: points > 0 ? def.color : t.white });
            for (let k = 0; k < stages; k++) {
                const cx = left + nameW + k * (cell + cellGap);
                const fill = clamp(points / this.stagePoints - k, 0, 1);
                r.roundRect(cx, y, cell, h, h * 0.35, t.empty, t.navy, 2.5);
                if (fill > 0)
                    r.roundRect(cx, y, cell * fill, h, h * 0.35, def.color, t.navy, 2.5);
            }
        });
    }
}
