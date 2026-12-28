import { label } from './label.js';
/** 아이템을 잡은 순간 비행기 위로 떠오르는 이름. */
export class ItemToast {
    constructor(theme, layout) {
        this.theme = theme;
        this.layout = layout;
        this.name = '';
        this.left = 0;
    }
    show(name) {
        this.name = name;
        this.left = this.layout().itemToast.sec;
    }
    update(dt) {
        this.left = Math.max(0, this.left - dt);
    }
    render(r, { x, y }) {
        if (this.left <= 0)
            return;
        const { itemToast: L, type } = this.layout();
        const age = L.sec - this.left;
        const half = r.measure(this.name, type.emphasis) / 2 + L.edge;
        r.withAlpha(Math.min(1, age * 10, this.left * 4), () => {
            label(r, this.theme, this.name, Math.max(half, Math.min(r.width - half, x)), y - L.up - Math.min(1, age * 5) * L.rise, type.emphasis, { color: this.theme.gold });
        });
    }
}
