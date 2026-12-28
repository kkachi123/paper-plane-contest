/** 소리 장치 하나를 효과음과 배경음이 함께 쓴다. 브라우저는 손가락이 닿은 뒤에만 소리를 허락하므로 첫 터치에서 켠다. */
export class AudioDevice {
    constructor(host) {
        this.ctx = null;
        this.waiting = [];
        for (const type of ['pointerdown', 'pointerup'])
            host.addEventListener(type, () => this.unlock());
        // 화면을 끄거나 다른 앱으로 가면 소리도 멈춘다
        host.document.addEventListener('visibilitychange', () => this.follow(host.document.hidden));
    }
    /** 지금 소리를 낼 수 있으면 장치를, 아니면 null */
    get running() {
        return this.ctx?.state === 'running' ? this.ctx : null;
    }
    /** 장치가 처음 켜질 때(이미 켜졌으면 바로) 한 번 부른다. */
    whenReady(fn) {
        if (this.ctx)
            fn(this.ctx);
        else
            this.waiting.push(fn);
    }
    unlock() {
        try {
            if (!this.ctx) {
                this.ctx = new AudioContext();
                for (const fn of this.waiting.splice(0))
                    fn(this.ctx);
            }
            this.wake(this.ctx);
        }
        catch {
            /* 소리를 낼 수 없는 환경이면 조용히 진행 */
        }
    }
    follow(hidden) {
        if (!this.ctx)
            return;
        if (hidden)
            this.ctx.suspend().catch(() => undefined);
        else
            this.wake(this.ctx);
    }
    /** 기기에 따라 손가락이 다시 닿아야 켜지기도 한다. 그때는 다음 터치에서 다시 부른다. */
    wake(ctx) {
        if (ctx.state !== 'running')
            ctx.resume().catch(() => undefined);
    }
}
