import { Registry } from './Registry.js';
/**
 * 씬 등록과 전환을 담당한다. 화면을 덮은 뒤에 씬을 바꾸고 다시 걷는다.
 * 바로 바꿀 때도 다음 프레임 시작에 적용해 update 도중에 씬이 바뀌는 문제를 막는다.
 */
export class SceneManager {
    constructor(curtain, 
    /** 덮는 데, 걷는 데 걸리는 시간(초) */
    sec) {
        this.curtain = curtain;
        this.sec = sec;
        this.scenes = new Registry('scene');
        this.current = null;
        this.key = '';
        this.pending = null;
        /** 가리개의 진행(0~2). 쉬는 동안 2 */
        this.u = 2;
    }
    register(key, scene) {
        this.scenes.register(key, scene);
        return this;
    }
    /** 등록한 씬을 모두 비운다. 새로 만든 씬으로 갈아 끼울 때 쓴다. */
    clear() {
        this.scenes = new Registry('scene');
    }
    change(key, data, { cover = true, between } = {}) {
        this.pending = { key, data, between };
        if (cover && this.current)
            this.u = 0;
    }
    /** 화면을 덮는 중. 이 동안에는 아무것도 누를 수 없다 */
    get isCovering() {
        return this.u < 1;
    }
    /** 다른 씬으로 가기로 했다 */
    get isChanging() {
        return this.pending !== null;
    }
    get currentKey() {
        return this.key;
    }
    /** 가리개를 움직이고, 다 덮으면 씬을 바꾼다. */
    advance(dt) {
        this.u = this.u < 1 ? Math.min(1, this.u + dt / this.sec.cover) : Math.min(2, this.u + dt / this.sec.reveal);
        if (this.isCovering || !this.pending)
            return;
        const { key, data, between } = this.pending;
        this.pending = null;
        this.current?.exit();
        between?.();
        this.key = key;
        this.current = this.scenes.get(key);
        this.current.enter(data);
    }
    update(dt) {
        this.current?.update(dt);
    }
    /** 화면이 가려졌음을 지금 씬에 알린다. */
    hide() {
        this.current?.onHide?.();
    }
    /** 뒤로 가기를 지금 씬에 알린다. 씬이 할 일을 했으면 true */
    back() {
        return this.current?.onBack?.() ?? false;
    }
    render(r) {
        this.current?.render(r);
    }
    /** 가리개. 창보다도 위에 그린다. */
    renderCurtain(r) {
        if (this.u < 2)
            this.curtain.render(r, this.u);
    }
}
