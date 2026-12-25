import type { UiMoment } from '../../config/feedback.js';
import type { UpgradeDef } from '../../config/types.js';
import type { IScene } from '../../core/IScene.js';
import type { Rect } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import type { GameContext } from '../GameContext.js';
import { Scenery } from '../scenery/Scenery.js';
import { emptyFrame } from '../stage/StageFrame.js';
import { badge } from '../view/badge.js';
import { goldLabel } from '../view/goldLabel.js';
import { label } from '../view/label.js';
import { SceneKeys } from './SceneKeys.js';

/** 모은 골드로 영구 강화를 사는 곳. 목록은 config/upgrades.ts를 그대로 따른다. */
export class UpgradeScene implements IScene {
  private readonly scenery = new Scenery();
  private readonly buttons: ButtonGroup<UiMoment>;
  private time = 0;

  constructor(private readonly ctx: GameContext) {
    const { layout, text, upgrades, scenes } = ctx;
    this.buttons = new ButtonGroup(ctx.cues)
      .add(new CanvasButton(() => layout().upgrade.start, text.upgrade.start, layout().primaryButton), 'start', () => scenes.change(SceneKeys.play))
      .add(new CanvasButton(() => layout().upgrade.toTitle, text.toTitle, layout().secondaryButton), 'tap', () => scenes.change(SceneKeys.title));
    upgrades.defs.forEach((def, i) =>
      this.buttons.add(
        new CanvasButton(
          () => this.buyRect(i),
          () => (upgrades.isMaxed(def) ? text.upgrade.max : upgrades.cost(def).toLocaleString('ko-KR')),
          () => (upgrades.canBuy(def) ? layout().goldButton : layout().mutedButton),
        ),
        'buy',
        () => (upgrades.buy(def) ? 'buy' : 'deny'),
      ),
    );
  }

  enter(): void {
    this.ctx.music.play(this.ctx.config.music.home);
    this.ctx.input.consumeTap();
  }

  exit(): void {}

  update(dt: number): void {
    this.time += dt;
    const { input } = this.ctx;
    input.consumeDragDelta();
    this.buttons.update(input.consumeTap(), input.pressing);
  }

  private cardRect(i: number): Rect {
    const { card } = this.ctx.layout().upgrade;
    return { x: card.x, y: card.y + i * (card.h + card.gap), w: card.w, h: card.h };
  }

  private buyRect(i: number): Rect {
    const { buy } = this.ctx.layout().upgrade;
    const c = this.cardRect(i);
    return { x: c.x + c.w - buy.right - buy.w, y: c.y + (c.h - buy.h) / 2 - 2, w: buy.w, h: buy.h };
  }

  render(r: Renderer): void {
    const { config, text, wallet } = this.ctx;
    const t = config.theme;
    const all = this.ctx.layout();
    const { upgrade: L, type, centerX: cx } = all;
    this.ctx.stage.render({ ...emptyFrame(this.scenery), time: this.time, dim: t.resultDim });
    label(r, t, text.upgrade.title, cx, L.titleY, type.heading, { color: t.gold });
    goldLabel(r, t, all, wallet.gold, L.gold.x, L.gold.y, type.score);
    this.ctx.upgrades.defs.forEach((def, i) => this.card(r, i, def));
    this.buttons.render(r);
  }

  private card(r: Renderer, i: number, def: UpgradeDef): void {
    const t = this.ctx.config.theme;
    const { upgrade: L, type } = this.ctx.layout();
    const c = this.cardRect(i);
    const level = this.ctx.upgrades.level(def);
    r.roundRect(c.x, c.y, c.w, c.h, L.card.radius, t.white, t.navy, 3);
    const left = c.x + L.padX + L.badge.size + L.badge.gap;
    badge(r, t, def.badge, c.x + L.padX, c.y + (c.h - L.badge.size) / 2, L.badge.size);
    r.text(def.name, left, c.y + L.nameY, { size: type.emphasis, color: t.navy });
    r.text(def.desc, left, c.y + L.descY, { size: type.label, color: t.muted });
    for (let k = 0; k < def.maxLevel; k++) r.circle(left + L.dots.r + k * L.dots.gap, c.y + L.dots.y, L.dots.r, k < level ? t.gold : t.empty, t.navy, 1.5);
  }
}
