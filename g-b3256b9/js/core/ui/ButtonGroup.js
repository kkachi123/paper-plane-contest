/** 화면 하나의 버튼 묶음. 눌린 버튼을 찾아 할 일을 하고, 버튼마다 정한 신호(소리, 진동)를 낸다. */
export class ButtonGroup {
    constructor(signal) {
        this.signal = signal;
        this.items = [];
        this.pressing = null;
    }
    add(button, cue, run) {
        this.items.push({ button, cue, run });
        return this;
    }
    /** 버튼이 눌렸으면 true. pressing은 손가락이 닿아 있는 자리로, 눌린 모양을 그리는 데 쓴다. */
    update(tap, pressing) {
        this.pressing = pressing;
        const item = this.items.find((i) => i.button.hit(tap));
        if (!item)
            return false;
        this.pressing = null;
        this.signal.play(item.run() ?? item.cue);
        return true;
    }
    render(r) {
        for (const { button } of this.items)
            button.render(r, button.hit(this.pressing));
    }
}
