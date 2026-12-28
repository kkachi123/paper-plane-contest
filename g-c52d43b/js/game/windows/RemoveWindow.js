import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { GameWindow } from './GameWindow.js';
/** 계정을 지우기 전에 한 번 더 묻는 창. 다 지우면 게임이 처음부터 다시 열린다. */
export class RemoveWindow extends GameWindow {
    constructor(ctx, members, 
    /** 지우려고 구글에 다녀왔으면 그 열쇠 */
    key = null) {
        super(ctx, ctx.text.account.removal.title);
        this.members = members;
        this.key = key;
        this.step = 'note';
        const { layout, text } = ctx;
        const { removal } = text.account;
        const place = (id) => () => {
            const { panel: p, [id]: b } = layout().removal;
            return { x: p.x + b.x, y: p.y + b.y, w: b.w, h: b.h };
        };
        const face = () => (this.step === 'busy' ? removal.busy : this.step === 'ask' || this.step === 'other' ? removal.confirm : removal.remove);
        this.buttons
            .add(new CanvasButton(place('close'), text.close, layout().secondaryButton), 'close', () => (this.step === 'busy' ? 'limit' : ctx.windows.close()))
            .add(new CanvasButton(place('remove'), face, () => (this.step === 'busy' ? layout().mutedButton : layout().secondaryButton)), 'tap', () => this.press());
    }
    onBack() {
        if (this.step === 'busy')
            this.ctx.cues.play('limit');
        else
            super.onBack();
    }
    panel() {
        return this.ctx.layout().removal.panel;
    }
    content(r, p) {
        const { config: { theme: t }, layout, text } = this.ctx;
        const { removal: L, type } = layout();
        const { removal } = text.account;
        const cx = p.x + p.w / 2;
        removal.lines.forEach((line, i) => r.text(line, cx, p.y + L.lineY + i * L.lineGap, { size: type.label, color: t.navy, align: 'center' }));
        r.text(removal[this.step === 'busy' ? 'note' : this.step], cx, p.y + L.noteY, { size: type.label, color: t.coral, align: 'center' });
    }
    press() {
        if (this.step === 'busy')
            return 'limit';
        const again = this.step === 'ask' || this.step === 'other';
        this.step = 'busy';
        void this.run(again);
    }
    async run(again) {
        try {
            const key = again ? await this.members.ask('remove') : this.key;
            this.key = null;
            if (again && !key) {
                this.step = 'ask';
                return;
            }
            const result = await this.members.remove(key ?? undefined);
            if (result !== 'done')
                this.step = result;
        }
        catch (e) {
            console.warn(e);
            this.step = 'failed';
        }
    }
}
