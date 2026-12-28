/** 도감에 새로 등록한 것을 위쪽에 작게 알린다. 한꺼번에 여럿이면 차례로 보여 준다. */
export class DexToast {
    constructor(theme, text, layout) {
        this.theme = theme;
        this.text = text;
        this.layout = layout;
        this.waiting = [];
        this.name = '';
        this.left = 0;
    }
    show(name) {
        this.waiting.push(name);
    }
    clear() {
        this.waiting.length = 0;
        this.left = 0;
    }
    update(dt) {
        this.left = Math.max(0, this.left - dt);
        if (this.left > 0 || this.waiting.length === 0)
            return;
        this.name = this.waiting.shift() ?? '';
        this.left = this.layout().dexToast.sec;
    }
    render(r) {
        if (this.left <= 0)
            return;
        const { theme: t } = this;
        const { dexToast: L, type, centerX } = this.layout();
        const age = L.sec - this.left;
        const words = this.text.dex.added;
        const [wordsW, nameW] = [r.measure(words, type.small), r.measure(this.name, type.small)];
        const w = wordsW + L.gap + nameW + L.padX * 2;
        const x = centerX - w / 2;
        const y = L.y - Math.max(0, 1 - age * 7) * L.drop;
        r.withAlpha(Math.min(1, age * 9, this.left * 5) * L.alpha, () => {
            r.roundRect(x, y, w, L.h, L.h / 2, t.navy);
            r.text(words, x + L.padX, y + L.textY, { size: type.small, color: t.gold });
            r.text(this.name, x + L.padX + wordsW + L.gap, y + L.textY, { size: type.small, color: t.white });
        });
    }
}
