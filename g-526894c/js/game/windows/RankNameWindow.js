import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { pencilIcon } from '../view/icons.js';
import { GameWindow } from './GameWindow.js';
/** 별명 창: 참가하기 전이면 정하고, 참가한 뒤면 바꾼다. 이름은 뽑거나 직접 쓴다. */
export class RankNameWindow extends GameWindow {
    constructor(ctx, club, 
    /** 정하거나 바꾸고 나서 할 일 */
    done) {
        super(ctx, () => (this.changing ? ctx.text.rank.name.change : ctx.text.rank.name.title));
        this.club = club;
        this.done = done;
        this.name = '';
        this.note = 'sends';
        /** 이미 있어서 숫자를 붙여 준 이름과, 붙이기 전의 이름 */
        this.numbered = { name: '', wanted: '' };
        this.writing = false;
        /** 키보드 자리를 비켜 위로 올라간 만큼(0~1) */
        this.lift = 0;
        const { layout, text } = ctx;
        const words = text.rank.name;
        const place = (id) => () => {
            const p = this.panel();
            const { [id]: b } = layout().rankName;
            return { x: p.x + b.x, y: p.y + b.y, w: b.w, h: b.h };
        };
        const redraw = () => {
            const p = this.panel();
            const { redraw: b } = layout().rankName;
            return { x: p.x + (p.w - b.w) / 2, y: p.y + b.y, w: b.w, h: b.h };
        };
        this.buttons
            .add(new CanvasButton(redraw, words.redraw, () => (this.waits ? layout().mutedButton : layout().secondaryButton)), 'tap', () => this.redraw())
            .add(new CanvasButton(place('close'), text.close, layout().secondaryButton), 'close', () => ctx.windows.close())
            .add(new CanvasButton(place('join'), () => (this.changing ? words.rename : words.join), () => (this.busy || this.waits ? layout().mutedButton : layout().goldButton)), 'tap', () => this.submit());
    }
    onOpen() {
        super.onOpen();
        const { typing } = this.ctx;
        typing.onFocus = () => this.startTyping();
        this.lift = 0;
        if (this.busy)
            return;
        this.set(this.club.name || this.club.names.draw(), this.club.lost ? 'lost' : 'sends');
    }
    onClose() {
        const { typing } = this.ctx;
        this.writing = false;
        typing.hide();
        typing.onFocus = null;
    }
    onBack() {
        if (this.ctx.typing.focused)
            this.ctx.typing.blur();
        else
            super.onBack();
    }
    update(dt, tap, pressing, slide) {
        const { typing, layout } = this.ctx;
        const { rankName: L, type } = layout();
        // 키보드의 완료를 누르면 게임이 모르는 사이에 쓰기가 끝난다
        if (this.writing && !typing.focused)
            this.take();
        if (typing.focused)
            this.read();
        super.update(dt, tap, pressing, slide);
        if (tap)
            this.stopTyping();
        const step = dt / L.liftSec;
        this.lift = Math.max(0, Math.min(1, this.lift + (typing.focused ? step : -step)));
        if (!this.ctx.windows.has(this))
            return;
        const p = this.panel();
        if (this.busy || this.waits)
            typing.hide();
        else
            typing.place({ x: p.x + L.name.x, y: p.y + L.name.y, w: L.name.w, h: L.name.h }, { size: type.score, color: this.ctx.config.theme.navy });
    }
    panel() {
        const { panel: p, typingY } = this.ctx.layout().rankName;
        const u = 1 - (1 - this.lift) ** 2;
        return { ...p, y: p.y + (Math.min(p.y, typingY) - p.y) * u };
    }
    content(r, p) {
        const { config: { theme: t }, layout, text, typing } = this.ctx;
        const { rankName: L, type } = layout();
        const words = text.rank.name;
        const cx = p.x + p.w / 2;
        const box = { x: p.x + L.name.x, y: p.y + L.name.y };
        const writing = typing.focused;
        const { max } = this.club.names.def.typed;
        r.text(writing ? this.fill(words.typedAbout) : words.about, cx, p.y + L.aboutY, { size: type.label, color: t.muted, align: 'center' });
        r.roundRect(box.x, box.y, L.name.w, L.name.h, L.name.radius, writing ? t.white : t.sky, writing ? t.coral : t.navy, 3);
        if (writing) {
            const over = typing.value.length > max;
            r.text(`${typing.value.length}/${max}`, box.x + L.name.w - L.name.countX, box.y + L.name.countY, { size: type.small, color: over ? t.coral : t.muted, align: 'right' });
        }
        else {
            r.text(this.name, cx, box.y + L.name.textY, { size: type.score, color: t.navy, align: 'center', maxWidth: L.name.textW });
            if (!this.waits)
                pencilIcon(r, box.x + L.name.w - L.name.pencilX, box.y + L.name.h / 2, L.name.pencil, t.navy);
        }
        const calm = this.note === 'sends' || this.note === 'busy';
        r.text(this.noteText(), cx, p.y + L.noteY, { size: type.small, color: calm ? t.muted : t.coral, align: 'center', maxWidth: L.noteW });
    }
    noteText() {
        const words = this.ctx.text.rank.name;
        if (this.waits && this.note !== 'busy')
            return words.wait.replace('{n}', String(this.club.renameWait));
        if (this.note === 'sends')
            return this.changing ? words.pause.replace('{n}', String(this.club.renameDays)) : words.sends;
        return this.fill(words.notes[this.note]);
    }
    fill(line) {
        const { min, max } = this.club.names.def.typed;
        return line.replace('{min}', String(min)).replace('{max}', String(max));
    }
    get changing() {
        return this.club.name !== '';
    }
    get busy() {
        return this.note === 'busy';
    }
    /** 바꾼 지 얼마 되지 않아 기다려야 한다 */
    get waits() {
        return this.changing && this.club.renameWait > 0;
    }
    set(name, note) {
        this.name = name;
        this.note = note;
    }
    /** 뽑은 이름은 고쳐 쓰지 않으므로 빈칸에서 시작한다. */
    startTyping() {
        this.writing = true;
        this.ctx.cues.play('tap');
        this.ctx.typing.value = this.club.names.isDrawn(this.name) ? '' : this.name;
        this.note = 'sends';
    }
    read() {
        this.note = this.club.names.faultSoon(this.ctx.typing.value) ?? 'sends';
    }
    /** 쓴 것을 이름으로 받는다. 아무것도 쓰지 않았으면 전에 있던 이름을 그대로 둔다. */
    stopTyping() {
        this.ctx.typing.blur();
        if (this.writing)
            this.take();
    }
    take() {
        this.writing = false;
        const { value } = this.ctx.typing;
        if (value)
            this.set(value, this.club.names.fault(value) ?? 'sends');
    }
    redraw() {
        if (this.busy || this.waits)
            return 'limit';
        this.ctx.typing.blur();
        this.writing = false;
        this.set(this.club.names.draw(), 'sends');
    }
    submit() {
        if (this.busy || this.waits)
            return 'limit';
        this.stopTyping();
        const { club, name } = this;
        const { names } = club;
        const drawn = names.isDrawn(name);
        const fault = drawn ? null : names.fault(name);
        if (fault) {
            this.note = fault;
            return 'limit';
        }
        if (name === club.name)
            return 'limit';
        this.note = 'busy';
        (this.changing ? club.rename(name) : club.join(name)).then((result) => {
            if (result === 'taken') {
                if (drawn)
                    return this.set(names.draw(), 'drawn');
                // 숫자를 붙인 것도 있으면 처음 쓴 이름에 다시 붙인다
                const wanted = name === this.numbered.name ? this.numbered.wanted : name;
                this.numbered = { name: names.numbered(wanted), wanted };
                this.set(this.numbered.name, 'numbered');
            }
            else if (result === 'early')
                this.note = 'early';
            else if (result === 'gone')
                this.note = 'lost';
            else {
                this.note = 'sends';
                if (this.ctx.windows.has(this))
                    this.done();
            }
        }, (e) => {
            console.warn(e);
            this.note = 'offline';
        });
    }
}
