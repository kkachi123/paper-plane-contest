import type { UpgradeDef } from '../../config/types.js';
import type { IScene } from '../../core/IScene.js';
import type { Rect } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import type { GameContext } from '../GameContext.js';
import { Scenery } from '../scenery/Scenery.js';
import { emptyFrame } from '../stage/StageFrame.js';
import { goldLabel } from '../view/goldLabel.js';
import { label } from '../view/label.js';
import { SceneKeys } from './SceneKeys.js';

/** 모은 골드로 영구 강화를 사는 곳. 목록은 config/upgrades.ts를 그대로 따른다. */
export class UpgradeScene implements IScene {
  private readonly scenery = new Scenery();
  private readonly rows: { def: UpgradeDef; buy: CanvasButton }[];
  private readonly start: CanvasButton;
  private readonly toTitle: CanvasButton;
  private time = 0;

  constructor(private readonly ctx: GameContext) {
    const { layout, text, upgrades } = ctx;
    this.rows = upgrades.defs.map((def, i) => ({
      def,
      buy: new CanvasButton(
        () => this.buyRect(i),
        () => (upgrades.isMaxed(def) ? text.upgrade.max : upgrades.cost(def).toLocaleString('ko-KR')),
        () => (upgrades.canBuy(def) ? layout().goldButton : layout().mutedButton),
      ),
    }));
    this.start = new CanvasButton(() => layout().upgrade.start, text.upgrade.start, layout().primaryButton);
    this.toTitle = new CanvasButton(() => layout().upgrade.toTitle, text.toTitle, layout().secondaryButton);
  }

  enter(): void {
    this.ctx.music.play(this.ctx.config.music.home);
    this.ctx.playLog.shopOpened();
    this.ctx.input.consumeTap();
  }

  exit(): void {
    this.ctx.playLog.shopClosed();
  }

  update(dt: number): void {
    this.time += dt;
    const { input, scenes } = this.ctx;
    const tap = input.consumeTap();
    input.consumeDragDelta();
    if (this.start.hit(tap)) scenes.change(SceneKeys.play);
    else if (this.toTitle.hit(tap)) scenes.change(SceneKeys.title);
    else for (const { def, buy } of this.rows) if (buy.hit(tap)) this.buy(def);
  }

  private buy(def: UpgradeDef): void {
    const { upgrades, playLog, audio, haptics } = this.ctx;
    if (!upgrades.buy(def)) {
      audio.play('deny');
      return;
    }
    playLog.purchased(def.id, upgrades.level(def));
    audio.play('buy');
    haptics.buzz([20]);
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
    this.rows.forEach((row, i) => this.card(r, i, row.def, row.buy));
    this.start.render(r);
    this.toTitle.render(r);
  }

  private card(r: Renderer, i: number, def: UpgradeDef, buy: CanvasButton): void {
    const t = this.ctx.config.theme;
    const { upgrade: L, type } = this.ctx.layout();
    const c = this.cardRect(i);
    const level = this.ctx.upgrades.level(def);
    r.roundRect(c.x, c.y, c.w, c.h, L.card.radius, t.white, t.navy, 3);
    r.text(def.name, c.x + L.padX, c.y + L.nameY, { size: type.emphasis, color: t.navy });
    r.text(def.desc, c.x + L.padX, c.y + L.descY, { size: type.label, color: t.muted });
    for (let k = 0; k < def.maxLevel; k++) r.circle(c.x + L.padX + L.dots.r + k * L.dots.gap, c.y + L.dots.y, L.dots.r, k < level ? t.gold : t.empty, t.navy, 1.5);
    buy.render(r);
  }
}
