import { pointInRect } from '../../core/math.js';
/** 언어를 고르는 버튼. 언어마다 한 칸이고 지금 언어를 칠한다. 환경설정과 로그인 화면이 함께 쓴다. */
export class LanguageSwitch {
    constructor(ctx, rect) {
        this.ctx = ctx;
        this.rect = rect;
    }
    addTo(buttons) {
        this.ctx.language.list.forEach(({ id }, i) => {
            const cell = { hit: (p) => p !== null && pointInRect(p, this.cell(i)), render: () => undefined };
            buttons.add(cell, 'step', () => (this.ctx.language.choose(id) ? 'step' : 'limit'));
        });
    }
    render(r) {
        const { config: { theme: t }, language: { list, current }, layout } = this.ctx;
        const { radius, fontSize } = layout().languageSwitch;
        const { x, y, w, h } = this.rect();
        r.roundRect(x, y, w, h, radius, t.empty, t.navy, 2.5);
        list.forEach((l, i) => {
            const c = this.cell(i);
            if (l === current)
                r.roundRect(c.x, c.y, c.w, c.h, radius, t.gold, t.navy, 2.5);
            r.text(l.name, c.x + c.w / 2, c.y + c.h / 2 + 1, { size: fontSize, color: l === current ? t.navy : t.muted, align: 'center', baseline: 'middle' });
        });
    }
    cell(i) {
        const { x, y, w, h } = this.rect();
        const each = w / this.ctx.language.list.length;
        return { x: x + each * i, y, w: each, h };
    }
}
