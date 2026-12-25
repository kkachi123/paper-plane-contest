import type { IScene } from '../../core/IScene.js';
import type { Renderer } from '../../core/Renderer.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { BestRecord } from '../BestRecord.js';
import { poses } from '../character/poses.js';
import type { GameContext } from '../GameContext.js';
import { Scenery } from '../scenery/Scenery.js';
import { emptyFrame } from '../stage/StageFrame.js';
import { label } from '../view/label.js';
import { SceneKeys } from './SceneKeys.js';

/** 대회장에서 비행기를 치켜들고 폼을 잡고 있는 첫 화면. */
export class TitleScene implements IScene {
  private readonly scenery = new Scenery();
  private readonly start: CanvasButton;
  private readonly tuning: CanvasButton;
  private readonly diagram: CanvasButton;
  private readonly best: BestRecord;
  private time = 0;

  constructor(private readonly ctx: GameContext) {
    const { layout, text } = ctx;
    this.start = new CanvasButton(() => layout().title.start, text.start, layout().primaryButton);
    this.tuning = new CanvasButton(() => layout().title.tuning, text.tuning, layout().secondaryButton);
    this.diagram = new CanvasButton(() => layout().title.diagram, text.diagram, layout().secondaryButton);
    this.best = new BestRecord(ctx.storage);
  }

  enter(): void {
    this.ctx.input.consumeTap();
    this.ctx.input.consumeDragDelta();
  }

  exit(): void {}

  update(dt: number): void {
    this.time += dt;
    const tap = this.ctx.input.consumeTap();
    this.ctx.input.consumeDragDelta();
    if (this.start.hit(tap)) this.ctx.scenes.change(SceneKeys.play);
    else if (this.tuning.hit(tap)) this.ctx.ui.openTuning();
    else if (this.diagram.hit(tap)) this.ctx.ui.openDiagram();
  }

  render(r: Renderer): void {
    const { text } = this.ctx;
    const { theme: t, evolution } = this.ctx.config;
    const { title: L, type, centerX: cx } = this.ctx.layout();
    this.ctx.stage.render({
      ...emptyFrame(this.scenery),
      time: this.time,
      actor: { ...L.hero, pose: poses.ready(this.time), holding: evolution.stages[0].plane, podium: true },
    });
    label(r, t, text.titleTop, cx, L.topY, type.title, { color: t.gold });
    label(r, t, text.titleBottom, cx, L.bottomY, type.title);
    text.question.forEach((line, i) => label(r, t, line, cx, L.questionY + i * L.questionGap, type.body));
    this.start.render(r);
    this.tuning.render(r);
    this.diagram.render(r);
    const best = this.best.value;
    label(r, t, best > 0 ? `${text.best} ${best.toLocaleString('ko-KR')}${text.meter}` : text.howTo, cx, L.bestY, type.label);
    label(r, t, text.version, cx, L.versionY, type.small);
  }
}
