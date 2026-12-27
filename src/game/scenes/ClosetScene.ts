import { slots, type ClosetItem, type PlaneItem, type SlotId } from '../../config/closet.js';
import type { UiMoment } from '../../config/feedback.js';
import type { IScene } from '../../core/IScene.js';
import type { Rect, Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import { CanvasButton, type ButtonStyle } from '../../core/ui/CanvasButton.js';
import { poses, type PoseId } from '../character/poses.js';
import { LookRack, SlotRack, type IRack } from '../closet/racks.js';
import type { GameContext } from '../GameContext.js';
import { Scenery } from '../scenery/Scenery.js';
import { emptyFrame, type Actor } from '../stage/StageFrame.js';
import { FlairDust } from '../fx/FlairDust.js';
import { FxSystem } from '../fx/FxSystem.js';
import { ClosetView, type Dress } from '../view/ClosetView.js';
import { goldLabel } from '../view/goldLabel.js';
import { label } from '../view/label.js';
import { pageDots } from '../view/pageDots.js';
import { PickGrid } from '../view/PickGrid.js';
import { newDot } from '../view/tile.js';
import { SceneKeys, type PlaneVisit } from './SceneKeys.js';

/** 비행기와 옷을 고르는 화면. 가진 것은 누르면 바로 갈아입고, 없는 것은 걸쳐 보고 살 수 있다. 비행기는 여기서 모습만 고르고, 얻으면 열리는 능력은 강화소에서 고른다. */
export class ClosetScene implements IScene {
  private readonly scenery = new Scenery();
  private readonly buttons: ButtonGroup<UiMoment>;
  private readonly toAbility: ButtonGroup<UiMoment>;
  private readonly view: ClosetView;
  private readonly grid: PickGrid;
  private readonly fx: FxSystem;
  private readonly dust: FlairDust;
  private slot: SlotId = 'plane';
  private rack: IRack;
  private picked: ClosetItem;
  private time = 0;
  /** 갈아입은 뒤 잠깐 짓는 자세. swap이면 비행기를 바꿔 쥐느라 손이 빈다 */
  private mood: { pose: PoseId; since: number; swap: boolean } | null = null;

  constructor(private readonly ctx: GameContext) {
    const { layout, text, scenes, closet } = ctx;
    this.rack = new LookRack(closet);
    this.picked = this.wornItem();
    this.fx = new FxSystem(ctx.config.fx, layout().closet.gold);
    this.dust = new FlairDust(this.fx);
    this.view = new ClosetView(ctx);
    this.grid = new PickGrid(() => layout().closet.tile, layout().closet.pager);
    this.toAbility = new ButtonGroup(ctx.cues).add(new CanvasButton(() => layout().closet.toAbility, text.closet.toAbility, layout().secondaryButton), 'tap', () => scenes.change(SceneKeys.upgrade, { plane: this.picked.id } satisfies PlaneVisit));
    this.buttons = new ButtonGroup(ctx.cues)
      .add(new CanvasButton(() => layout().closet.action, () => this.view.actionText(this.picked), () => this.actionStyle()), 'start', () => this.act())
      .add(new CanvasButton(() => layout().closet.toTitle, text.toTitle, layout().secondaryButton), 'tap', () => scenes.change(SceneKeys.title));
    slots.forEach((slot, i) =>
      this.buttons.add(new CanvasButton(() => this.tabRect(i), text.closet.slots[slot], () => (this.slot === slot ? layout().tabOn : layout().tabOff)), 'tap', () => this.open(slot)),
    );
  }

  /** 비행기를 건네받으면 그 비행기를 고른 채로 펼친다. 보기만 할 뿐 외형은 그대로다. */
  enter(data?: unknown): void {
    const visit = data as PlaneVisit | undefined;
    this.ctx.music.play(this.ctx.config.music.home);
    this.ctx.input.consumeTap();
    this.open('plane', visit?.plane);
    this.mood = null;
  }

  exit(): void {
    this.fx.list.length = 0;
    this.ctx.closet.markSeen(this.slot);
  }

  update(dt: number): void {
    this.time += dt;
    if (this.mood && this.time - this.mood.since > this.ctx.layout().closet.moodSec) this.mood = null;
    this.dust.update(dt, this.view.planeAt(this.time), this.dress.flair, this.ctx.layout().closet.plane.zoom);
    this.fx.update(dt);
    const { input } = this.ctx;
    if (this.grid.update(dt, input)) this.ctx.cues.play('step');
    const tap = input.consumeTap();
    if (this.hasAbility && this.toAbility.update(tap, input.pressing)) return;
    if (!this.buttons.update(tap, input.pressing) && tap) this.pick(tap);
  }

  /** 그 자리의 칸을 펼친다. 보고 있던 칸의 새것 표시는 지운다. */
  private open(slot: SlotId, show?: string): void {
    const { closet } = this.ctx;
    closet.markSeen(this.slot);
    this.slot = slot;
    this.rack = slot === 'plane' ? new LookRack(closet) : new SlotRack(closet, slot);
    const list = this.rack.list();
    this.picked = list.find((item) => item.id === show) ?? this.wornItem();
    this.grid.open(list.length, list.indexOf(this.picked));
  }

  /** 가진 비행기를 보고 있어 강화소에서 그 능력을 쓸 수 있다. */
  private get hasAbility(): boolean {
    return this.picked.slot === 'plane' && this.ctx.closet.owns(this.picked);
  }

  private wornItem(): ClosetItem {
    const list = this.rack.list();
    return list.find((item) => this.rack.isWorn(item)) ?? list[0];
  }

  private pick(tap: Vec2): void {
    const { rack, ctx: { cues } } = this;
    const item = rack.list()[this.grid.at(tap)];
    if (!item) return;
    this.picked = item;
    if (rack.isWorn(item)) return cues.play('tap');
    if (!rack.wear(item)) return cues.play('step');
    cues.play('wear');
    this.dressed('gotIt');
  }

  private actionStyle(): ButtonStyle {
    const { closet, layout } = this.ctx;
    if (closet.owns(this.picked)) return layout().closet.go;
    return closet.canBuy(this.picked) ? layout().goldButton : layout().mutedButton;
  }

  /** 가진 것을 보고 있으면 던지러 가고, 아니면 산다. */
  private act(): UiMoment | void {
    if (!this.ctx.closet.owns(this.picked)) return this.buy();
    this.ctx.scenes.change(SceneKeys.play);
  }

  /** 사서 바로 쓴다. */
  private buy(): UiMoment {
    if (!this.ctx.closet.buy(this.picked)) return 'deny';
    this.rack.wear(this.picked);
    this.dressed('hype');
    return 'bought';
  }

  private dressed(pose: PoseId): void {
    this.mood = { pose, since: this.time, swap: this.slot === 'plane' };
  }

  private tabRect(i: number): Rect {
    const { tab: t } = this.ctx.layout().closet;
    return { x: t.x + i * (t.w + t.gap), y: t.y, w: t.w, h: t.h };
  }

  private actor(): Actor {
    const { closet, layout } = this.ctx;
    const pose = this.mood ? poses[this.mood.pose](this.time - this.mood.since) : poses.ready(this.time);
    return { ...layout().closet.hero, pose, podium: true, outfit: closet.outfit(this.picked), holding: this.mood?.swap ? undefined : this.dress.model };
  }

  /** 보여 줄 비행기: 비행기를 고르는 중이면 보고 있는 것, 아니면 지금의 외형. */
  private get plane(): PlaneItem {
    return this.picked.slot === 'plane' ? this.picked : this.ctx.closet.lookPlane;
  }

  /** 보여 줄 비행기의 지금 단계 모습. */
  private get dress(): Dress {
    const { hangar } = this.ctx;
    return { model: hangar.model(this.plane), flair: hangar.flair(this.plane) };
  }

  render(r: Renderer): void {
    const { config: { theme: t }, text, wallet, closet, layout, stage } = this.ctx;
    const all = layout();
    const { closet: L, type, centerX } = all;
    stage.render({ ...emptyFrame(this.scenery), time: this.time, dim: t.resultDim, actor: this.actor() });
    label(r, t, text.closet.title, centerX, L.titleY, type.distance, { color: t.gold });
    goldLabel(r, t, all, wallet.gold, L.gold.x, L.gold.y, type.body, 'right');
    this.view.plane(r, this.dress, this.time, this.fx.list);
    this.rack.list().forEach((item, i) => {
      const at = this.grid.rect(i);
      if (at) this.view.tile(r, at, item, { picked: item === this.picked, worn: this.rack.isWorn(item) });
    });
    pageDots(r, t, this.grid.pages, this.grid.page, { ...L.dots, x: centerX });
    this.view.info(r, this.picked);
    if (this.hasAbility) this.toAbility.render(r);
    this.buttons.render(r);
    slots.forEach((slot, i) => {
      if (closet.list(slot).some((item) => closet.isNew(item))) newDot(r, t, this.tabRect(i));
    });
  }
}
