import type { IInput } from './input/IInput.js';
import type { Renderer } from './Renderer.js';
import type { SceneManager } from './SceneManager.js';
import type { WindowStack } from './ui/WindowStack.js';

/** 게임 루프. 프레임 간격(dt)을 계산해 씬을 갱신하고 그린다. 창이 열려 있으면 창만 갱신한다. */
export class Game {
  private last = 0;
  private paused = false;

  constructor(
    private readonly scenes: SceneManager,
    private readonly windows: WindowStack,
    private readonly input: IInput,
    private readonly renderer: Renderer,
    private readonly maxDt: number,
  ) {}

  start(): void {
    document.addEventListener('visibilitychange', () => {
      this.last = 0;
      if (document.hidden) this.scenes.hide();
    });
    requestAnimationFrame(this.frame);
  }

  /** 개발용 조절 판이 열려 있는 동안 모두 멈춘다. */
  setPaused(paused: boolean): void {
    this.paused = paused;
    this.last = 0;
  }

  private readonly frame = (time: number): void => {
    const dt = this.last === 0 ? 0 : Math.min((time - this.last) / 1000, this.maxDt);
    this.last = time;
    if (!this.paused) this.update(dt);
    this.renderer.beginFrame();
    this.scenes.render(this.renderer);
    this.windows.render(this.renderer);
    this.scenes.renderCurtain(this.renderer);
    requestAnimationFrame(this.frame);
  };

  private update(dt: number): void {
    this.scenes.advance(dt);
    if (this.scenes.isCovering) return;
    if (this.windows.isOpen) this.windows.update(dt, this.input);
    else this.scenes.update(dt);
  }
}
