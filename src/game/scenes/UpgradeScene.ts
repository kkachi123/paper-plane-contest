import { enhance } from '../../config/enhance.js';
import type { UiMoment } from '../../config/feedback.js';
import type { UpgradeDef } from '../../config/types.js';
import type { IScene } from '../../core/IScene.js';
import type { Rect } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import type { Odds } from '../economy/UpgradeService.js';
import { EnhanceShow } from '../enhance/EnhanceShow.js';
import type { GameContext } from '../GameContext.js';
import { Scenery } from '../scenery/Scenery.js';
import { emptyFrame } from '../stage/StageFrame.js';
import { badge } from '../view/badge.js';
import { goldLabel } from '../view/goldLabel.js';
import { label } from '../view/label.js';
import { amountText, effectText, percent } from '../view/upgradeText.js';
import { SceneKeys } from './SceneKeys.js';

/** 모은 골드로 영구 강화에 도전하는 곳. 성공 확률과 확정까지 남은 횟수를 숨김없이 보여 준다. 목록은 config/upgrades.ts를 그대로 따른다. */
export class UpgradeScene implements IScene {
  private readonly scenery = new Scenery();
  private readonly buttons: ButtonGroup<UiMoment>;
  private readonly show: EnhanceShow;
  private time = 0;

  constructor(private readonly ctx: GameContext) {
    const { layout, text, upgrades, scenes } = ctx;
    this.show = new EnhanceShow(ctx, () => ctx.hangar.model(ctx.closet.lookPlane), (def) => upgrades.attempt(def));
    this.buttons = new ButtonGroup(ctx.cues)
      .add(new CanvasButton(() => layout().upgrade.start, text.upgrade.start, layout().primaryButton), 'start', () => scenes.change(SceneKeys.play))
      .add(new CanvasButton(() => layout().upgrade.toTitle, text.toTitle, layout().secondaryButton), 'tap', () => scenes.change(SceneKeys.title));
    upgrades.defs.forEach((def, i) =>
      this.buttons.add(
        new CanvasButton(
          () => this.buyRect(i),
          () => upgrades.next(def)?.cost.toLocaleString('ko-KR') ?? text.upgrade.max,
          () => (upgrades.canBuy(def) ? layout().goldButton : layout().mutedButton),
        ),
        'step',
        () => {
          const result = upgrades.attempt(def);
          if (!result) return 'deny';
          this.show.open(result);
        },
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
    const tap = input.consumeTap();
    if (this.show.isOpen) this.show.update(dt, tap, input.pressing);
    else this.buttons.update(tap, input.pressing);
  }

  private cardRect(i: number): Rect {
    const { card } = this.ctx.layout().upgrade;
    return { x: card.x, y: card.y + i * (card.h + card.gap), w: card.w, h: card.h };
  }

  private buyRect(i: number): Rect {
    const { buy } = this.ctx.layout().upgrade;
    const c = this.cardRect(i);
    return { x: c.x + c.w - buy.right - buy.w, y: c.y + buy.y, w: buy.w, h: buy.h };
  }

  render(r: Renderer): void {
    const { config, text, wallet } = this.ctx;
    const t = config.theme;
    const all = this.ctx.layout();
    const { upgrade: L, type, centerX: cx } = all;
    const { show } = this;
    this.ctx.stage.render({ ...emptyFrame(this.scenery), time: this.time, dim: show.isOpen ? enhance.dim : t.resultDim, actor: show.actor() });
    if (show.isOpen) {
      show.render(r);
      return;
    }
    label(r, t, text.upgrade.title, cx, L.titleY, type.heading, { color: t.gold });
    goldLabel(r, t, all, wallet.gold, L.gold.x, L.gold.y, type.score);
    this.ctx.upgrades.defs.forEach((def, i) => this.card(r, i, def));
    this.buttons.render(r);
  }

  private card(r: Renderer, i: number, def: UpgradeDef): void {
    const { config: { theme: t }, upgrades } = this.ctx;
    const { upgrade: L, type } = this.ctx.layout();
    const c = this.cardRect(i);
    const level = upgrades.level(def);
    const odds = upgrades.odds(def);
    r.roundRect(c.x, c.y, c.w, c.h, L.card.radius, t.white, t.navy, 3);
    const left = c.x + L.padX + L.badge.size + L.badge.gap;
    badge(r, t, def.badge, c.x + L.padX, c.y + (c.h - L.badge.size) / 2, L.badge.size);
    r.text(def.name, left, c.y + L.nameY, { size: type.body, color: t.navy });
    r.text(`${level}/${def.steps.length}`, left + L.bar.w, c.y + L.nameY, { size: type.small, color: t.muted, align: 'right' });
    r.text(odds ? `${effectText(def, level)} → ${amountText(def, level + 1)}` : effectText(def, level), left, c.y + L.effectY, { size: type.small, color: t.muted, maxWidth: L.bar.w });
    if (odds) this.odds(r, odds, left, c);
    this.bar(r, def, level, left, c.y + L.bar.y);
  }

  /** 성공 확률, 실패로 오른 만큼, 확정까지 남은 횟수. */
  private odds(r: Renderer, { base, bonus, sureIn }: Odds, left: number, c: Rect): void {
    const { config: { theme: t }, text: { upgrade: words } } = this.ctx;
    const { upgrade: L, type } = this.ctx.layout();
    const sure = sureIn === 1;
    const chance = `${words.chance} ${percent(sure ? 1 : base)}`;
    r.text(chance, left, c.y + L.chanceY, { size: type.label, color: t.navy });
    if (bonus > 0 && !sure) r.text(`+${percent(bonus)}`, left + r.measure(chance, type.label) + 5, c.y + L.chanceY, { size: type.label, color: t.coral });
    if (base < 1) r.text(sure ? words.sureNow : `${sureIn}${words.sureAfter}`, c.x + c.w - L.buy.right - L.buy.w / 2, c.y + L.sureY, { size: type.small, color: sure ? t.coral : t.muted, align: 'center', maxWidth: L.buy.w });
  }

  /** 단계 막대. 연출이 바뀌는 구간마다 나눠 그린다. */
  private bar(r: Renderer, { steps }: UpgradeDef, level: number, x: number, y: number): void {
    const { theme: t } = this.ctx.config;
    const { bar: b } = this.ctx.layout().upgrade;
    const w = b.w / steps.length;
    r.roundRect(x, y, b.w, b.h, b.h / 2, t.empty, t.navy, 2);
    if (level > 0) r.roundRect(x, y, Math.max(b.h, w * level), b.h, b.h / 2, t.gold, t.navy, 2);
    steps.forEach((s, i) => {
      if (i > 0 && s.show !== steps[i - 1].show) r.roundRect(x + w * i - 1, y, 2, b.h, 0, t.navy);
    });
  }
}
