import type { IScene } from '../../core/IScene.js';
import type { Renderer } from '../../core/Renderer.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import type { GameContext } from '../GameContext.js';
import { BestScore } from '../BestScore.js';
import { NotebookBackground } from '../view/NotebookBackground.js';
import { SceneKeys } from './SceneKeys.js';

export class TitleScene implements IScene {
  private readonly bg: NotebookBackground;
  private readonly start: CanvasButton;
  private readonly tuning: CanvasButton;
  private readonly diagram: CanvasButton;
  private readonly best: BestScore;
  private time = 0;

  constructor(private readonly ctx: GameContext) {
    const { layout, text, config } = ctx;
    this.bg = new NotebookBackground(config.world, config.theme);
    this.start = new CanvasButton(layout.title.start, text.start, layout.primaryButton);
    this.tuning = new CanvasButton(layout.title.tuning, text.tuning, layout.secondaryButton);
    this.diagram = new CanvasButton(layout.title.diagram, text.diagram, layout.secondaryButton);
    this.best = new BestScore(ctx.storage);
  }

  enter(): void {
    this.ctx.input.consumeTap();
    this.ctx.input.consumeDragDelta();
  }

  exit(): void {}

  update(dt: number): void {
    this.time += dt;
    this.bg.update(dt);
    const tap = this.ctx.input.consumeTap();
    this.ctx.input.consumeDragDelta();
    if (this.start.hit(tap)) this.ctx.scenes.change(SceneKeys.play);
    else if (this.tuning.hit(tap)) this.ctx.ui.openTuning();
    else if (this.diagram.hit(tap)) this.ctx.ui.openDiagram();
  }

  render(r: Renderer): void {
    const { theme: t, world, player } = this.ctx.config;
    const { text } = this.ctx;
    const L = this.ctx.layout.title;
    const type = this.ctx.layout.type;
    const cx = world.width / 2;
    this.bg.render(r);
    const bob = Math.sin(this.time * L.bobSpeed) * L.bobAmp;
    this.ctx.shapes.get(player.shape)(r, cx, L.planeY + bob, L.planeSize, t, { flash: false, seed: 0 });
    r.text(text.title, cx, L.titleY, { size: type.title, color: t.ink, align: 'center', weight: 700 });
    r.text(text.howTo, cx, L.howToY, { size: type.body, color: t.pencilDark, align: 'center' });
    r.text(text.howTo2, cx, L.howTo2Y, { size: type.body, color: t.pencilDark, align: 'center' });
    this.start.render(r);
    this.tuning.render(r);
    this.diagram.render(r);
    const best = this.best.value;
    if (best > 0) r.text(`${text.best} ${best}`, cx, L.bestY, { size: type.body, color: t.ink, align: 'center' });
    r.text(text.version, cx, L.versionY, { size: type.small, color: t.pencil, align: 'center' });
  }
}
