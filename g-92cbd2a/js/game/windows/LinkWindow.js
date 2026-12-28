import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { GameWindow } from './GameWindow.js';
import { PickWindow } from './PickWindow.js';
/** 구글을 잇는 동안 떠 있는 창. 열리면 바로 구글 로그인을 시작한다. 끝나면 스스로 닫힌다. */
export class LinkWindow extends GameWindow {
    constructor(ctx, members, 
    /** 이미 로그인하고 돌아왔으면 그 열쇠 */
    key = null) {
        super(ctx, ctx.text.account.link.title);
        this.members = members;
        this.key = key;
        this.failed = false;
        /** 구글 창을 기다리는 중이거나 실패했다 */
        this.canClose = true;
        const { layout, text } = ctx;
        const place = () => {
            const { panel: p, close } = layout().notice;
            return { x: p.x + (p.w - close.w) / 2, y: p.y + p.h - close.bottom, w: close.w, h: close.h };
        };
        const button = new CanvasButton(place, text.close, layout().secondaryButton);
        // 이미 시작한 일은 되돌릴 수 없으므로, 끝난 뒤에만 닫을 수 있다
        this.buttons.add({ hit: (p) => this.canClose && button.hit(p), render: (r, on) => this.canClose && button.render(r, on) }, 'close', () => ctx.windows.close());
    }
    onOpen() {
        super.onOpen();
        void this.run();
    }
    onBack() {
        if (this.canClose)
            super.onBack();
        else
            this.ctx.cues.play('limit');
    }
    panel() {
        return this.ctx.layout().notice.panel;
    }
    content(r, p) {
        const { config: { theme: t }, layout, text } = this.ctx;
        const { notice: L, type } = layout();
        const { link } = text.account;
        (this.failed ? link.failed : link.busy).forEach((line, i) => r.text(line, p.x + p.w / 2, p.y + L.lineY + i * L.lineGap, { size: type.label, color: t.navy, align: 'center' }));
    }
    async run() {
        const { windows } = this.ctx;
        try {
            const key = this.key ?? (await this.members.ask('connect'));
            if (!windows.has(this))
                return;
            this.canClose = false;
            const result = key ? await this.members.connect(key) : 'done';
            windows.close();
            if (result === 'pick')
                windows.open(new PickWindow(this.ctx, this.members));
        }
        catch (e) {
            console.warn(e);
            this.failed = true;
            this.canClose = true;
        }
    }
}
