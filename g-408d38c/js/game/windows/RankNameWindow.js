import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { GameWindow } from './GameWindow.js';
/** 별명 정하기 창: 뽑힌 이름이 마음에 들면 랭킹에 참가한다. */
export class RankNameWindow extends GameWindow {
    constructor(ctx, club, 
    /** 참가하고 나서 할 일 */
    joined) {
        super(ctx, ctx.text.rank.name.title);
        this.club = club;
        this.joined = joined;
        this.name = '';
        this.note = 'sends';
        const { layout, text } = ctx;
        const words = text.rank.name;
        const place = (id) => () => {
            const { panel: p, [id]: b } = layout().rankName;
            return { x: p.x + b.x, y: p.y + b.y, w: b.w, h: b.h };
        };
        const redraw = () => {
            const { panel: p, redraw: b } = layout().rankName;
            return { x: p.x + (p.w - b.w) / 2, y: p.y + b.y, w: b.w, h: b.h };
        };
        this.buttons
            .add(new CanvasButton(redraw, words.redraw, layout().secondaryButton), 'tap', () => this.redraw())
            .add(new CanvasButton(place('close'), text.close, layout().secondaryButton), 'close', () => ctx.windows.close())
            .add(new CanvasButton(place('join'), words.join, () => (this.busy ? layout().mutedButton : layout().goldButton)), 'tap', () => this.join());
    }
    onOpen() {
        super.onOpen();
        if (this.busy)
            return;
        this.name = this.club.draw();
        this.note = 'sends';
    }
    panel() {
        return this.ctx.layout().rankName.panel;
    }
    content(r, p) {
        const { config, layout, text } = this.ctx;
        const t = config.theme;
        const { rankName: L, type } = layout();
        const words = text.rank.name;
        const cx = p.x + p.w / 2;
        r.text(words.about, cx, p.y + L.aboutY, { size: type.label, color: t.muted, align: 'center' });
        r.roundRect(p.x + L.name.x, p.y + L.name.y, L.name.w, L.name.h, L.name.radius, t.sky, t.navy, 3);
        r.text(this.name, cx, p.y + L.name.y + L.name.textY, { size: type.score, color: t.navy, align: 'center', maxWidth: L.name.w - 24 });
        r.text(words[this.note], cx, p.y + L.noteY, { size: type.small, color: this.note === 'offline' ? t.coral : t.muted, align: 'center' });
    }
    get busy() {
        return this.note === 'joining';
    }
    redraw() {
        if (this.busy)
            return 'limit';
        this.name = this.club.draw();
        this.note = 'sends';
    }
    join() {
        if (this.busy)
            return 'limit';
        this.note = 'joining';
        this.club.join(this.name).then((result) => {
            this.note = 'sends';
            if (result === 'taken') {
                this.name = this.club.draw();
                this.note = 'taken';
            }
            else if (this.ctx.windows.has(this))
                this.joined();
        }, () => (this.note = 'offline'));
    }
}
