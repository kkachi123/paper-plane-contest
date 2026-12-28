/** 겹쳐 열린 창들. 맨 위 창만 보이고 입력을 받으며, 하나라도 열려 있으면 뒤의 씬은 멈춘다. */
export class WindowStack {
    constructor() {
        this.list = [];
    }
    get isOpen() {
        return this.list.length > 0;
    }
    has(w) {
        return this.list.includes(w);
    }
    open(w) {
        this.list.push(w);
        w.onOpen();
    }
    /** 맨 위 창을 닫는다. 아래에 창이 있으면 다시 보인다. */
    close() {
        this.list.pop()?.onClose?.();
    }
    /** 뒤로 가기를 맨 위 창에 알린다. 창이 맡았으면 true */
    back() {
        const top = this.list[this.list.length - 1];
        if (!top?.onBack)
            return false;
        top.onBack();
        return true;
    }
    clear() {
        while (this.isOpen)
            this.close();
    }
    update(dt, input) {
        const slide = { by: input.consumeDragDelta(), touching: input.touching };
        this.list[this.list.length - 1]?.update(dt, input.consumeTap(), input.pressing, slide);
    }
    render(r) {
        this.list[this.list.length - 1]?.render(r);
    }
}
