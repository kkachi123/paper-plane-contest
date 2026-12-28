/** 나중에 할 일을 모아 두고 시간이 되면 차례로 한다. */
export class Later {
    constructor() {
        this.queue = [];
    }
    /** sec초 뒤에 실행한다. */
    add(sec, run) {
        this.queue.push({ left: sec, run });
    }
    update(dt) {
        if (this.queue.length === 0)
            return;
        for (const q of this.queue)
            if ((q.left -= dt) <= 0)
                q.run();
        this.queue = this.queue.filter((q) => q.left > 0);
    }
}
