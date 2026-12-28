import { clamp } from '../math.js';
/** 옆으로 밀어서 넘기는 쪽. 손가락을 따라 움직이다가 놓으면 가까운 쪽에 멈춘다. */
export class Pager {
    constructor(def) {
        this.def = def;
        this.page = 0;
        this.count = 1;
        /** 지금 쪽이 제자리에서 밀려난 거리 */
        this.offset = 0;
        this.dragging = false;
    }
    /** 쪽 수를 정하고 그 쪽을 바로 펼친다. */
    open(count, page) {
        this.count = Math.max(1, count);
        this.page = clamp(page, 0, this.count - 1);
        this.offset = 0;
        this.dragging = false;
    }
    get pages() {
        return this.count;
    }
    /** 지금 펼쳐진 자리. 1.3이면 둘째 쪽에서 셋째 쪽으로 3할쯤 넘어갔다 */
    get position() {
        return this.page - this.offset / this.def.width;
    }
    /** 넘어갔으면 true. dx는 이번 프레임에 손가락이 움직인 거리 */
    update(dt, dx, touching) {
        const { width, turnPx, settle, edge } = this.def;
        if (dx !== 0) {
            this.dragging = true;
            const toward = this.offset + dx > 0 ? -1 : 1;
            this.offset += this.has(this.page + toward) ? dx : dx * edge;
        }
        if (touching)
            return false;
        const turn = this.dragging && Math.abs(this.offset) > turnPx ? -Math.sign(this.offset) : 0;
        this.dragging = false;
        if (turn !== 0 && this.has(this.page + turn)) {
            this.page += turn;
            this.offset += turn * width;
            return true;
        }
        this.offset *= Math.exp(-settle * dt);
        return false;
    }
    /** i쪽이 지금 놓일 자리(제자리에서 벗어난 x). 화면 밖이면 null */
    place(i) {
        const x = (i - this.page) * this.def.width + this.offset;
        return Math.abs(x) < this.def.width ? x : null;
    }
    has(page) {
        return page >= 0 && page < this.count;
    }
}
