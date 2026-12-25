import type { IScene } from '../../core/IScene.js';
import type { Renderer } from '../../core/Renderer.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { BestRecord } from '../BestRecord.js';
import { Crowd } from '../crowd/Crowd.js';
import type { GameContext } from '../GameContext.js';
import { Scenery } from '../scenery/Scenery.js';
import { emptyFrame } from '../stage/StageFrame.js';
import { label } from '../view/label.js';
import { SceneKeys } from './SceneKeys.js';

/** 운동장에 모인 아이들 틈에서 주인공이 비행기를 치켜들고 있는 첫 화면. */
export class TitleScene implements IScene {
  private readonly scenery = new Scenery();
  private readonly start: CanvasButton;
  private readonly tuning: CanvasButton;
  private readonly diagram: CanvasButton;
  private readonly upgrade: CanvasButton;
  private readonly records: CanvasButton;
  private readonly sound: CanvasButton;
  private readonly best: BestRecord;
  private readonly crowd: Crowd;
  private time = 0;

  constructor(private readonly ctx: GameContext) {
    const { layout, text } = ctx;
    this.start = new CanvasButton(() => layout().title.start, text.start, layout().primaryButton);
    this.tuning = new CanvasButton(() => layout().title.tuning, text.tuning, layout().secondaryButton);
    this.diagram = new CanvasButton(() => layout().title.diagram, text.diagram, layout().secondaryButton);
    this.upgrade = new CanvasButton(() => layout().title.upgrade, text.upgrade.button, () => (ctx.upgrades.anyAffordable ? layout().goldButton : layout().secondaryButton));
    this.records = new CanvasButton(() => layout().title.records, text.records, layout().secondaryButton);
    this.sound = new CanvasButton(() => layout().title.sound, () => (ctx.ui.soundOn() ? text.soundOn : text.soundOff), layout().smallButton);
    this.best = new BestRecord(ctx.storage);
    this.crowd = new Crowd(ctx.config.intro, ctx.config.evolution.stages[0].plane);
  }

  enter(): void {
    this.ctx.music.play(this.ctx.config.music.home);
    this.ctx.input.consumeTap();
    this.ctx.input.consumeDragDelta();
  }

  exit(): void {}

  update(dt: number): void {
    this.time += dt;
    const tap = this.ctx.input.consumeTap();
    this.ctx.input.consumeDragDelta();
    if (this.start.hit(tap)) this.ctx.scenes.change(SceneKeys.play);
    else if (this.upgrade.hit(tap)) this.ctx.scenes.change(SceneKeys.upgrade);
    else if (this.records.hit(tap)) this.ctx.ui.openRecords();
    else if (this.sound.hit(tap)) this.toggleSound();
    else if (this.tuning.hit(tap)) this.ctx.ui.openTuning();
    else if (this.diagram.hit(tap)) this.ctx.ui.openDiagram();
  }

  private toggleSound(): void {
    this.ctx.ui.toggleSound();
    this.ctx.audio.play('pick');
  }

  render(r: Renderer): void {
    const { text } = this.ctx;
    const { theme: t } = this.ctx.config;
    const { title: L, type, centerX: cx } = this.ctx.layout();
    this.ctx.stage.render({
      ...emptyFrame(this.scenery),
      time: this.time,
      crowd: this.crowd.waiting(this.time, L.hero, L.crowd),
    });
    label(r, t, text.titleTop, cx, L.topY, type.title, { color: t.gold });
    label(r, t, text.titleBottom, cx, L.bottomY, type.title);
    text.question.forEach((line, i) => label(r, t, line, cx, L.questionY + i * L.questionGap, type.body));
    this.start.render(r);
    for (const b of [this.upgrade, this.records, this.tuning, this.diagram, this.sound]) b.render(r);
    const best = this.best.value;
    label(r, t, best > 0 ? `${text.best} ${best.toLocaleString('ko-KR')}${text.meter}` : text.howTo, cx, L.bestY, type.label);
    label(r, t, text.version, cx, L.versionY, type.small);
  }
}
