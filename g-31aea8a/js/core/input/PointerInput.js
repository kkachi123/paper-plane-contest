/** Pointer Events로 터치와 마우스를 같은 코드로 처리한다. 한 손가락만 추적한다. */
export class PointerInput {
    constructor(target, toLogical, options) {
        this.toLogical = toLogical;
        this.options = options;
        this.activeId = null;
        this.lastPos = { x: 0, y: 0 };
        this.startPos = { x: 0, y: 0 };
        this.startTime = 0;
        this.moved = 0;
        this.drag = { x: 0, y: 0 };
        this.tap = null;
        this.onDown = (e) => {
            if (this.activeId !== null)
                return;
            this.activeId = e.pointerId;
            e.target.setPointerCapture?.(e.pointerId);
            this.lastPos = this.toLogical(e.clientX, e.clientY);
            this.startPos = this.lastPos;
            this.startTime = performance.now();
            this.moved = 0;
        };
        this.onMove = (e) => {
            if (e.pointerId !== this.activeId)
                return;
            const p = this.toLogical(e.clientX, e.clientY);
            const dx = p.x - this.lastPos.x;
            const dy = p.y - this.lastPos.y;
            this.drag = { x: this.drag.x + dx, y: this.drag.y + dy };
            this.moved += Math.abs(dx) + Math.abs(dy);
            this.lastPos = p;
        };
        this.onUp = (e) => {
            if (e.pointerId !== this.activeId)
                return;
            const elapsed = (performance.now() - this.startTime) / 1000;
            if (this.moved <= this.options.tapMaxMove && elapsed <= this.options.tapMaxSec)
                this.tap = this.startPos;
            this.activeId = null;
        };
        this.onCancel = (e) => {
            if (e.pointerId === this.activeId)
                this.activeId = null;
        };
        target.addEventListener('pointerdown', this.onDown);
        target.addEventListener('pointermove', this.onMove);
        target.addEventListener('pointerup', this.onUp);
        target.addEventListener('pointercancel', this.onCancel);
    }
    get pressing() {
        return this.activeId !== null && this.moved <= this.options.tapMaxMove ? this.startPos : null;
    }
    get touching() {
        return this.activeId !== null;
    }
    consumeDragDelta() {
        const d = this.drag;
        this.drag = { x: 0, y: 0 };
        return d;
    }
    consumeTap() {
        const t = this.tap;
        this.tap = null;
        return t;
    }
}
