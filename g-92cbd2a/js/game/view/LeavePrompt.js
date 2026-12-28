/** 뒤로 가기를 처음 누르면 물어보고, 그 말이 떠 있는 동안 다시 누르면 게임을 끄게 둔다. */
export class LeavePrompt {
    constructor(ctx) {
        this.ctx = ctx;
        this.left = 0;
    }
    get isOpen() {
        return this.left > 0;
    }
    /** 게임을 꺼도 되면 false */
    press() {
        if (this.isOpen)
            return false;
        this.left = this.ctx.layout().title.leave.sec;
        this.ctx.cues.play('warn');
        return true;
    }
    update(dt) {
        this.left = Math.max(0, this.left - dt);
    }
    clear() {
        this.left = 0;
    }
    render(r) {
        if (!this.isOpen)
            return;
        const { config: { theme: t }, text } = this.ctx;
        const { title: { leave: L }, type, centerX: cx } = this.ctx.layout();
        const w = r.measure(text.leave, type.body) + L.padX * 2;
        r.roundRect(cx - w / 2, L.y, w, L.h, L.h / 2, t.navy);
        r.text(text.leave, cx, L.y + L.textY, { size: type.body, color: t.white, align: 'center' });
    }
}
