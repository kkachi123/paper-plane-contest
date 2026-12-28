import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { GameWindow } from './GameWindow.js';
/** 나쁜 별명을 신고할지 묻는 창. 신고하면 내 순위표에서 그 이름이 가려진다. */
export class ReportWindow extends GameWindow {
    constructor(ctx, club, row, 
    /** 뒤에 보이는 순위표 */
    behind) {
        super(ctx, ctx.text.rank.report.title);
        this.club = club;
        this.row = row;
        this.behind = behind;
        this.busy = false;
        this.failed = false;
        const { layout, text } = ctx;
        const words = text.rank.report;
        const place = (id) => () => {
            const { panel: p, [id]: b } = layout().rankReport;
            return { x: p.x + b.x, y: p.y + b.y, w: b.w, h: b.h };
        };
        this.buttons
            .add(new CanvasButton(place('close'), text.close, layout().secondaryButton), 'close', () => ctx.windows.close())
            .add(new CanvasButton(place('send'), () => (this.busy ? words.busy : words.send), () => (this.busy ? layout().mutedButton : layout().goldButton)), 'tap', () => this.send());
    }
    render(r) {
        this.behind.render(r);
        super.render(r);
    }
    panel() {
        return this.ctx.layout().rankReport.panel;
    }
    content(r, p) {
        const { config: { theme: t }, layout, text } = this.ctx;
        const { rankReport: L, type } = layout();
        const words = text.rank.report;
        const cx = p.x + p.w / 2;
        r.roundRect(p.x + L.name.x, p.y + L.name.y, L.name.w, L.name.h, L.name.radius, t.sky, t.navy, 2.5);
        r.text(this.row.name, cx, p.y + L.name.y + L.name.textY, { size: type.body, color: t.navy, align: 'center', maxWidth: L.name.w - 20 });
        (this.failed ? words.failed : words.lines).forEach((line, i) => r.text(line, cx, p.y + L.lineY + i * L.lineGap, { size: type.label, color: this.failed ? t.coral : t.muted, align: 'center' }));
    }
    send() {
        if (this.busy)
            return 'limit';
        this.busy = true;
        this.failed = false;
        this.club.flag(this.row).then(() => {
            if (this.ctx.windows.has(this))
                this.ctx.windows.close();
        }, (e) => {
            console.warn(e);
            this.busy = false;
            this.failed = true;
        });
    }
}
