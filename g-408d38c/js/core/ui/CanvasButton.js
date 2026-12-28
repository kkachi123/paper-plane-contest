import { pointInRect } from '../math.js';
/** 캔버스 위에 그리는 버튼. 탭 위치로 눌림을 판정한다. 화면 크기가 바뀌므로 자리는 매번 물어본다. */
export class CanvasButton {
    constructor(rect, face, style) {
        this.rect = rect;
        this.face = face;
        this.style = style;
    }
    hit(p) {
        return p !== null && pointInRect(p, this.rect());
    }
    render(r, pressed = false) {
        const { x, y, w, h } = this.rect();
        const s = typeof this.style === 'function' ? this.style() : this.style;
        const top = pressed ? y + s.lift : y;
        r.roundRect(x, y + s.lift, w, h, s.radius, s.stroke, s.stroke, 3);
        r.roundRect(x, top, w, h, s.radius, s.fill, s.stroke, 3);
        const { face } = this;
        if (typeof face === 'object')
            face.icon(r, x + w / 2, top + h / 2, s.fontSize, s.textColor);
        else
            r.text(typeof face === 'function' ? face() : face, x + w / 2, top + h / 2 + 1, { size: s.fontSize, color: s.textColor, align: 'center', baseline: 'middle', maxWidth: w - 12 });
    }
}
