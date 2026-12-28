/** 게임 루프. 프레임 간격(dt)을 계산해 씬을 갱신하고 그린다. 창이 열려 있으면 창만 갱신한다. */
export class Game {
    constructor(scenes, windows, input, renderer, maxDt) {
        this.scenes = scenes;
        this.windows = windows;
        this.input = input;
        this.renderer = renderer;
        this.maxDt = maxDt;
        this.last = 0;
        this.paused = false;
        this.frame = (time) => {
            const dt = this.last === 0 ? 0 : Math.min((time - this.last) / 1000, this.maxDt);
            this.last = time;
            if (!this.paused)
                this.update(dt);
            this.renderer.beginFrame();
            this.scenes.render(this.renderer);
            this.windows.render(this.renderer);
            this.scenes.renderCurtain(this.renderer);
            requestAnimationFrame(this.frame);
        };
    }
    start() {
        document.addEventListener('visibilitychange', () => {
            this.last = 0;
            if (document.hidden)
                this.scenes.hide();
        });
        requestAnimationFrame(this.frame);
    }
    /** 개발용 조절 판이 열려 있는 동안 모두 멈춘다. */
    setPaused(paused) {
        this.paused = paused;
        this.last = 0;
    }
    update(dt) {
        this.scenes.advance(dt);
        if (this.scenes.isCovering)
            return;
        if (this.windows.isOpen)
            this.windows.update(dt, this.input);
        else
            this.scenes.update(dt);
    }
}
