import type { IScene } from '../../core/IScene.js';
import type { Renderer } from '../../core/Renderer.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { BestScore } from '../BestScore.js';
import type { GameContext } from '../GameContext.js';
import { NotebookBackground } from '../view/NotebookBackground.js';
import { SceneKeys, type RunResult } from './SceneKeys.js';

export class ResultScene implements IScene {
  private readonly bg: NotebookBackground;
  private readonly retry: CanvasButton;
  private readonly toTitle: CanvasButton;
  private readonly best: BestScore;
  private result: RunResult = { score: 0, time: 0, kills: 0 };
  private isNewBest = false;

  constructor(private readonly ctx: GameContext) {
    const { layout, text, config } = ctx;
    this.bg = new NotebookBackground(config.world, config.theme);
    this.retry = new CanvasButton(layout.result.retry, text.retry, layout.primaryButton);
    this.toTitle = new CanvasButton(layout.result.toTitle, text.toTitle, layout.secondaryButton);
    this.best = new BestScore(ctx.storage);
  }

  enter(data?: unknown): void {
    this.result = data as RunResult;
    this.isNewBest = this.best.submit(this.result.score);
    this.ctx.input.consumeTap();
  }

  exit(): void {}

  update(dt: number): void {
    this.bg.update(dt * this.ctx.layout.result.bgSpeed);
    const tap = this.ctx.input.consumeTap();
    this.ctx.input.consumeDragDelta();
    if (this.retry.hit(tap)) this.ctx.scenes.change(SceneKeys.play);
    else if (this.toTitle.hit(tap)) this.ctx.scenes.change(SceneKeys.title);
  }

  render(r: Renderer): void {
    const { theme: t, world } = this.ctx.config;
    const { text } = this.ctx;
    const L = this.ctx.layout.result;
    const type = this.ctx.layout.type;
    const cx = world.width / 2;
    this.bg.render(r);
    r.text(text.gameOver, cx, L.headingY, { size: type.heading, color: t.red, align: 'center', weight: 700 });
    r.text(String(this.result.score), cx, L.scoreY, { size: type.hero, color: t.ink, align: 'center', weight: 700 });
    if (this.isNewBest) r.text(text.newBest, cx, L.bestY, { size: type.emphasis, color: t.red, align: 'center', weight: 700 });
    else r.text(`${text.best} ${this.best.value}`, cx, L.bestY, { size: type.body, color: t.pencilDark, align: 'center' });
    const line = `${text.survived} ${Math.floor(this.result.time)}${text.seconds}  ·  ${text.kills} ${this.result.kills}`;
    r.text(line, cx, L.statsY, { size: type.body, color: t.pencilDark, align: 'center' });
    this.retry.render(r);
    this.toTitle.render(r);
  }
}
