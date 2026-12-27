import { enhance } from '../../config/enhance.js';
import type { UiMoment } from '../../config/feedback.js';
import type { IScene } from '../../core/IScene.js';
import type { Rect } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import type { GameContext } from '../GameContext.js';
import { Scenery } from '../scenery/Scenery.js';
import { emptyFrame } from '../stage/StageFrame.js';
import { AbilityPage } from '../upgrade/AbilityPage.js';
import { BasicPage } from '../upgrade/BasicPage.js';
import type { IUpgradePage } from '../upgrade/IUpgradePage.js';
import { goldLabel } from '../view/goldLabel.js';
import { label } from '../view/label.js';
import { newDot } from '../view/tile.js';
import { SceneKeys, type PlaneVisit } from './SceneKeys.js';

/** 모은 골드로 더 강해지는 곳. 위의 버튼으로 기본 강화와 특수 능력을 오간다. */
export class UpgradeScene implements IScene {
  private readonly scenery = new Scenery();
  private readonly buttons: ButtonGroup<UiMoment>;
  private readonly pages: readonly { name: string; page: IUpgradePage }[];
  private readonly abilities: IUpgradePage;
  private page: IUpgradePage;
  private time = 0;

  constructor(private readonly ctx: GameContext) {
    const { layout, text, scenes } = ctx;
    this.abilities = new AbilityPage(ctx);
    this.pages = [
      { name: text.upgrade.pages.basic, page: new BasicPage(ctx) },
      { name: text.upgrade.pages.ability, page: this.abilities },
    ];
    this.page = this.pages[0].page;
    this.buttons = new ButtonGroup(ctx.cues)
      .add(new CanvasButton(() => layout().upgrade.start, text.upgrade.start, layout().primaryButton), 'start', () => scenes.change(SceneKeys.play))
      .add(new CanvasButton(() => layout().upgrade.toTitle, text.toTitle, layout().secondaryButton), 'tap', () => scenes.change(SceneKeys.title));
    this.pages.forEach(({ name, page }, i) =>
      this.buttons.add(new CanvasButton(() => this.tabRect(i), name, () => (this.page === page ? layout().tabOn : layout().tabOff)), 'tap', () => this.turn(page)),
    );
  }

  /** 비행기를 건네받으면 그 비행기의 특수 능력을 펼친다. */
  enter(data?: unknown): void {
    const visit = data as PlaneVisit | undefined;
    this.ctx.music.play(this.ctx.config.music.home);
    this.ctx.input.consumeTap();
    this.page = visit ? this.abilities : this.pages[0].page;
    this.page.open(visit?.plane);
  }

  exit(): void {
    this.page.close();
  }

  update(dt: number): void {
    this.time += dt;
    const { input } = this.ctx;
    const tap = input.consumeTap();
    const used = !this.page.covering && this.buttons.update(tap, input.pressing);
    this.page.update(dt, used ? null : tap);
  }

  private turn(page: IUpgradePage): void {
    this.page.close();
    this.page = page;
    page.open();
  }

  private tabRect(i: number): Rect {
    const { x, y, w, h, gap } = this.ctx.layout().upgrade.tab;
    return { x: x + i * (w + gap), y, w, h };
  }

  render(r: Renderer): void {
    const { config: { theme: t }, text, wallet, layout, stage } = this.ctx;
    const all = layout();
    const { upgrade: L, type } = all;
    const { page } = this;
    stage.render({ ...emptyFrame(this.scenery), time: this.time, dim: page.covering ? enhance.dim : t.resultDim, actor: page.actor() });
    if (page.covering) return page.render(r);
    label(r, t, text.upgrade.title, L.title.x, L.title.y, type.distance, { align: 'left', color: t.gold });
    goldLabel(r, t, all, wallet.gold, L.gold.x, L.gold.y, type.body, 'right');
    page.render(r);
    this.buttons.render(r);
    this.pages.forEach((p, i) => {
      if (p.page !== page && p.page.hasNews) newDot(r, t, this.tabRect(i));
    });
  }
}
