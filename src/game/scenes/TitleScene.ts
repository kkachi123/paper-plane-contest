import type { UiMoment } from '../../config/feedback.js';
import type { IScene } from '../../core/IScene.js';
import type { Renderer } from '../../core/Renderer.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { Crowd } from '../crowd/Crowd.js';
import type { GameContext } from '../GameContext.js';
import { Scenery } from '../scenery/Scenery.js';
import { emptyFrame } from '../stage/StageFrame.js';
import { gearIcon } from '../view/icons.js';
import { label } from '../view/label.js';
import { CareerWindow } from '../windows/CareerWindow.js';
import { SettingsWindow } from '../windows/SettingsWindow.js';
import { SceneKeys } from './SceneKeys.js';

/** 운동장에 모인 아이들 틈에서 주인공이 비행기를 치켜들고 있는 첫 화면. */
export class TitleScene implements IScene {
  private readonly scenery = new Scenery();
  private readonly buttons: ButtonGroup<UiMoment>;
  private readonly crowd: Crowd;
  private time = 0;

  /** bossOrder: "내 기록"에 보여 줄 보스 목록(나오는 순서) */
  constructor(
    private readonly ctx: GameContext,
    bossOrder: readonly string[],
  ) {
    const { layout, text, scenes, windows } = ctx;
    const settings = new SettingsWindow(ctx);
    const career = new CareerWindow(ctx, bossOrder);
    this.buttons = new ButtonGroup(ctx.cues)
      .add(new CanvasButton(() => layout().title.start, text.start, layout().primaryButton), 'start', () => scenes.change(SceneKeys.play))
      .add(new CanvasButton(() => layout().title.upgrade, text.upgrade.button, () => (ctx.upgrades.anyAffordable ? layout().goldButton : layout().secondaryButton)), 'tap', () => scenes.change(SceneKeys.upgrade))
      .add(new CanvasButton(() => layout().title.records, text.records, layout().secondaryButton), 'open', () => windows.open(career))
      .add(new CanvasButton(() => layout().title.settings, { icon: gearIcon }, layout().secondaryButton), 'open', () => windows.open(settings));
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
    const { input } = this.ctx;
    input.consumeDragDelta();
    this.buttons.update(input.consumeTap(), input.pressing);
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
    this.buttons.render(r);
    const best = this.ctx.best.value;
    label(r, t, best > 0 ? `${text.best} ${best.toLocaleString('ko-KR')}${text.meter}` : text.howTo, cx, L.bestY, type.label);
  }
}
