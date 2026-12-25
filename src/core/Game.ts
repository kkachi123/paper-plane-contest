import type { Renderer } from './Renderer.js';
import type { SceneManager } from './SceneManager.js';

/** 게임 루프. 프레임 간격(dt)을 계산해 씬을 갱신하고 그린다. */
export class Game {
  private last = 0;
  private paused = false;

  constructor(
    private readonly scenes: SceneManager,
    private readonly renderer: Renderer,
    private readonly maxDt: number,
  ) {}

  start(): void {
    document.addEventListener('visibilitychange', () => {
      this.last = 0;
    });
    requestAnimationFrame(this.frame);
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    this.last = 0;
  }

  private readonly frame = (time: number): void => {
    const dt = this.last === 0 ? 0 : Math.min((time - this.last) / 1000, this.maxDt);
    this.last = time;
    if (!this.paused) this.scenes.update(dt);
    this.renderer.beginFrame();
    this.scenes.render(this.renderer);
    requestAnimationFrame(this.frame);
  };
}
