import type { Renderer } from '../../core/Renderer.js';
import type { IWindow } from '../../core/ui/WindowStack.js';
import type { GameContext } from '../GameContext.js';
import { label } from '../view/label.js';

/** 다시 시작하기 전에 셋을 센다. 뒤를 가리지 않아서 그동안 적과 탄의 자리를 볼 수 있다. */
export class CountdownWindow implements IWindow {
  private time = 0;
  private told = 0;

  constructor(
    private readonly ctx: GameContext,
    private readonly onDone: () => void,
  ) {}

  onOpen(): void {
    this.time = 0;
    this.told = 0;
  }

  update(dt: number): void {
    const from = this.ctx.config.world.countdownSec;
    this.time += dt;
    if (this.time >= from) {
      this.ctx.windows.close();
      this.ctx.cues.play('resume');
      this.onDone();
      return;
    }
    if (this.time < this.told) return;
    this.told++;
    this.ctx.cues.play('count');
  }

  render(r: Renderer): void {
    const { config, layout } = this.ctx;
    const { countdown: L, centerX } = layout();
    const u = Math.min(1, (this.time % 1) / 0.25);
    label(r, config.theme, String(Math.max(1, Math.ceil(config.world.countdownSec - this.time))), centerX, L.y, L.size * (L.popFrom + (1 - L.popFrom) * (1 - (1 - u) ** 3)), { color: config.theme.gold, baseline: 'middle' });
  }
}
