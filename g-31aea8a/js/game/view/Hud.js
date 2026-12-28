import { stageText, timer } from '../../config/text.js';
import { badge } from './badge.js';
import { goldLabel } from './goldLabel.js';
import { label } from './label.js';
/** 체력, 날아간 거리와 초속, 비행 시간, 레벨과 경험치 막대, 가진 스킬을 화면 위쪽에 그린다. */
export class Hud {
    constructor(theme, text, layout) {
        this.theme = theme;
        this.text = text;
        this.layout = layout;
    }
    render(r, s) {
        const t = this.theme;
        const { hud: h, type } = this.layout();
        if (s.maxHp <= h.heartsMax) {
            const jolt = Math.sin(s.hurt * 40) * h.heartShake * s.hurt;
            for (let i = 0; i < s.maxHp; i++)
                this.heart(r, h.heartX + i * h.heartGap + jolt, h.heartY, i < s.hp);
        }
        else {
            this.heart(r, h.heartX, h.heartY, s.hp > 0);
            label(r, t, `${s.hp}/${s.maxHp}`, h.heartX + h.heartGap * 0.75, h.heartY + 1, type.body, { align: 'left', baseline: 'middle' });
        }
        label(r, t, `${s.meters.toLocaleString('ko-KR')}${this.text.meter}`, h.distanceX, h.distanceY, type.distance);
        if (s.speed)
            this.speed(r, s.speed.value, s.speed.color);
        if (s.bosses.length === 0) {
            label(r, t, `${this.text.lv} ${s.level}`, h.levelX, h.levelY, type.label, { align: 'left' });
            this.gauge(r, h.xpBar, s.xpProgress, t.gold);
        }
        s.bosses.forEach((b, i) => {
            const drop = i * h.bossRow.gap;
            label(r, t, b.name, h.levelX, h.levelY + drop, type.label, { align: 'left', maxWidth: h.bossBar.x - h.levelX - 6 });
            this.gauge(r, { ...h.bossBar, y: h.bossBar.y + drop, w: s.bosses.length > 1 ? h.bossRow.w : h.bossBar.w }, b.hpRatio, t.coral);
        });
        label(r, t, `${this.text.time} ${timer(s.sec)}`, h.levelX, h.timeY + Math.max(0, s.bosses.length - 1) * h.bossRow.gap, type.label, { align: 'left' });
        goldLabel(r, t, this.layout(), s.gold, h.gold.x, h.gold.y, type.label, 'right', s.goldPop);
        this.skills(r, s.skills);
    }
    speed(r, value, color = this.theme.white) {
        const { theme: t, text } = this;
        const { x, y, size, nameSize, gap } = this.layout().hud.speed;
        const number = `${Math.round(value)}${text.meter}`;
        const nameW = r.measure(text.perSecond, nameSize) + gap;
        const left = x - (nameW + r.measure(number, size)) / 2;
        label(r, t, text.perSecond, left, y, nameSize, { align: 'left', color });
        label(r, t, number, left + nameW, y, size, { align: 'left', color });
    }
    /** 가진 스킬의 아이콘과 단계. 천하제일 기술은 단계 대신 테두리로 다음에 나갈 때를 알린다. */
    skills(r, skills) {
        const { theme: t, text } = this;
        const { right, y, size, gap, levelY, levelSize, alpha, column } = this.layout().hud.skills;
        r.withAlpha(alpha, () => [false, true].forEach((build) => skills.filter((s) => s.build === build).forEach((s, i) => {
            const top = y + i * (size + gap);
            const x = right - size - (build ? column : 0);
            badge(r, t, s.badge, x, top, size, build && s.charge === undefined ? t.gold : t.navy);
            if (s.charge !== undefined)
                this.ready(r, { x, y: top, w: size, h: size }, s.charge);
            else
                label(r, t, build ? stageText(text, s.level) : `${text.lv}.${s.level}`, x + size / 2, top + levelY, levelSize);
        })));
    }
    /** 아이콘 테두리가 위쪽 가운데부터 한 바퀴 차오른다. */
    ready(r, { x, y, w, h }, charge) {
        const c = r.ctx;
        const { ringWidth, corner } = this.layout().hud.skills;
        const round = w * corner;
        c.save();
        c.beginPath();
        c.moveTo(x + w / 2, y);
        c.arcTo(x + w, y, x + w, y + h, round);
        c.arcTo(x + w, y + h, x, y + h, round);
        c.arcTo(x, y + h, x, y, round);
        c.arcTo(x, y, x + w, y, round);
        c.closePath();
        const around = 4 * w - (8 - 2 * Math.PI) * round;
        c.setLineDash([around * charge, around]);
        c.strokeStyle = this.theme.gold;
        c.lineWidth = ringWidth;
        c.stroke();
        c.restore();
    }
    gauge(r, bar, ratio, color) {
        const t = this.theme;
        r.roundRect(bar.x, bar.y, bar.w, bar.h, bar.h / 2, t.empty, t.navy, 2.5);
        if (ratio > 0)
            r.roundRect(bar.x, bar.y, Math.max(bar.h, bar.w * ratio), bar.h, bar.h / 2, color, t.navy, 2.5);
    }
    heart(r, x, y, full) {
        const s = this.layout().hud.heartSize;
        const t = this.theme;
        const c = r.ctx;
        c.beginPath();
        c.moveTo(x, y + s * 0.9);
        c.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.6, y - s * 1.3, x, y - s * 0.4);
        c.bezierCurveTo(x + s * 0.6, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9);
        c.lineJoin = 'round';
        c.strokeStyle = t.navy;
        c.lineWidth = 5;
        c.stroke();
        c.fillStyle = full ? t.coral : t.empty;
        c.fill();
    }
}
