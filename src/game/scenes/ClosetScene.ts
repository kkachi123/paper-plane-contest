import { slots, type ClosetItem, type PlaneItem, type SlotId } from '../../config/closet.js';
import type { UiMoment } from '../../config/feedback.js';
import type { IScene } from '../../core/IScene.js';
import { pointInRect, type Rect, type Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import { CanvasButton, type ButtonStyle } from '../../core/ui/CanvasButton.js';
import { Pager } from '../../core/ui/Pager.js';
import { poses, type PoseId } from '../character/poses.js';
import { LookRack, SlotRack, type IRack } from '../closet/racks.js';
import type { GameContext } from '../GameContext.js';
import { Scenery } from '../scenery/Scenery.js';
import { emptyFrame, type Actor } from '../stage/StageFrame.js';
import { FlairDust } from '../fx/FlairDust.js';
import { FxSystem } from '../fx/FxSystem.js';
import { RaiseShow, type Dress } from '../view/RaiseShow.js';
import { ClosetView } from '../view/ClosetView.js';
import { goldLabel } from '../view/goldLabel.js';
import { label } from '../view/label.js';
import { pageDots } from '../view/pageDots.js';
import { SceneKeys } from './SceneKeys.js';

/** 비행기와 옷을 고르는 화면. 가진 것은 누르면 바로 갈아입고, 없는 것은 걸쳐 보고 살 수 있다. 비행기는 능력과 외형을 따로 고르고, 위에 보이는 비행기는 외형을 고를 때만 바뀐다. */
export class ClosetScene implements IScene {
  private readonly scenery = new Scenery();
  private readonly buttons: ButtonGroup<UiMoment>;
  /** 비행기 칸 위의 능력, 외형 버튼 */
  private readonly sides: ButtonGroup<UiMoment>;
  private readonly raiseButton: ButtonGroup<UiMoment>;
  private readonly view: ClosetView;
  private readonly pager: Pager;
  private readonly fx: FxSystem;
  private readonly dust: FlairDust;
  private readonly show: RaiseShow;
  private slot: SlotId = 'plane';
  /** 비행기의 외형을 고르는 중이다 */
  private looking = false;
  private rack: IRack;
  private picked: ClosetItem;
  private time = 0;
  /** 갈아입은 뒤 잠깐 짓는 자세. swap이면 비행기를 바꿔 쥐느라 손이 빈다 */
  private mood: { pose: PoseId; since: number; swap: boolean } | null = null;

  constructor(private readonly ctx: GameContext) {
    const { layout, text, scenes, closet } = ctx;
    this.rack = new SlotRack(closet, this.slot);
    this.picked = this.wornItem();
    this.fx = new FxSystem(ctx.config.fx, layout().closet.gold);
    this.dust = new FlairDust(this.fx);
    this.show = new RaiseShow(this.fx, ctx.config.fx, ctx.config.world.width);
    this.view = new ClosetView(ctx, this.show);
    this.pager = new Pager(layout().closet.pager);
    this.raiseButton = new ButtonGroup(ctx.cues).add(new CanvasButton(() => this.view.raiseRect(), text.closet.raise, () => (ctx.hangar.canRaise(closet.plane) ? layout().goldButton : layout().mutedButton)), 'bought', () => this.raise());
    this.buttons = new ButtonGroup(ctx.cues)
      .add(new CanvasButton(() => layout().closet.action, () => this.view.actionText(this.picked), () => this.actionStyle()), 'start', () => this.act())
      .add(new CanvasButton(() => layout().closet.toTitle, text.toTitle, layout().secondaryButton), 'tap', () => scenes.change(SceneKeys.title));
    const side = (i: number, looking: boolean, face: string): CanvasButton => new CanvasButton(() => this.sideRect(i), face, () => (this.looking === looking ? layout().closet.tabOn : layout().closet.tabOff));
    this.sides = new ButtonGroup(ctx.cues)
      .add(side(0, false, text.closet.sides.ability), 'tap', () => this.open('plane'))
      .add(side(1, true, text.closet.sides.look), 'tap', () => this.open('plane', true));
    slots.forEach((slot, i) =>
      this.buttons.add(new CanvasButton(() => this.tabRect(i), text.closet.slots[slot], () => (this.slot === slot ? layout().closet.tabOn : layout().closet.tabOff)), 'tap', () => this.open(slot)),
    );
  }

  enter(): void {
    this.ctx.music.play(this.ctx.config.music.home);
    this.ctx.input.consumeTap();
    this.open('plane');
    this.mood = null;
  }

  exit(): void {
    this.show.stop();
    this.fx.list.length = 0;
    this.ctx.closet.markSeen(this.slot);
  }

  update(dt: number): void {
    this.time += dt;
    if (this.mood && this.time - this.mood.since > this.ctx.layout().closet.moodSec) this.mood = null;
    this.show.update(dt);
    this.dust.update(dt, this.view.planeAt(this.time), (this.show.old ?? this.dress).flair, this.ctx.layout().closet.plane.zoom);
    this.fx.update(dt);
    const { input } = this.ctx;
    if (this.pager.update(dt, input.consumeDragDelta().x, input.touching)) this.ctx.cues.play('step');
    const tap = input.consumeTap();
    if (this.raising && this.raiseButton.update(tap, input.pressing)) return;
    if (this.slot === 'plane' && this.sides.update(tap, input.pressing)) return;
    if (!this.buttons.update(tap, input.pressing) && tap) this.pick(tap);
  }

  /** 그 자리의 칸을 펼친다. 보고 있던 칸의 새것 표시는 지운다. */
  private open(slot: SlotId, looking = false): void {
    const { closet } = this.ctx;
    closet.markSeen(this.slot);
    this.show.stop();
    this.slot = slot;
    this.looking = looking;
    this.rack = looking ? new LookRack(closet) : new SlotRack(closet, slot);
    this.picked = this.wornItem();
    const list = this.rack.list();
    this.pager.open(Math.ceil(list.length / this.perPage), Math.floor(list.indexOf(this.picked) / this.perPage));
  }

  private wornItem(): ClosetItem {
    const list = this.rack.list();
    return list.find((item) => this.rack.isWorn(item)) ?? list[0];
  }

  private get perPage(): number {
    const { columns, rows } = this.ctx.layout().closet.tile;
    return columns * rows;
  }

  /** 설명 칸에 강화 버튼이 있는지: 가진 비행기를 보고 있고 더 키울 수 있을 때 */
  private get raising(): boolean {
    const item = this.picked;
    return !this.looking && item.slot === 'plane' && this.ctx.closet.owns(item) && this.ctx.hangar.next(item) !== null;
  }

  /** 능력을 키운다. 그 비행기를 외형으로도 쓰고 있을 때만 위의 비행기가 바뀐다. */
  private raise(): UiMoment {
    const { hangar, closet: { plane, lookPlane } } = this.ctx;
    const before = plane === lookPlane ? this.dress : null;
    if (!hangar.raise(plane)) return 'deny';
    this.show.start(before, { at: () => this.view.planeAt(this.time), grand: !hangar.next(plane) });
    this.dressed('hype');
    return hangar.next(plane) ? 'bought' : 'enhanceGrand';
  }

  private pick(tap: Vec2): void {
    const { rack, ctx: { cues } } = this;
    const item = rack.list().find((_, i) => {
      const at = this.tileRect(i);
      return at !== null && pointInRect(tap, at);
    });
    if (!item) return;
    if (item !== this.picked) this.show.stop();
    this.picked = item;
    if (rack.isWorn(item)) return cues.play('tap');
    if (!rack.wear(item)) return cues.play('step');
    cues.play('wear');
    // 능력만 바뀌면 겉모습은 그대로니 주인공도 가만히 있는다
    if (item.slot !== 'plane' || this.looking) this.dressed('gotIt');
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
    this.mood = { pose, since: this.time, swap: this.looking };
  }

  private tabRect(i: number): Rect {
    const { tab: t } = this.ctx.layout().closet;
    return { x: t.x + i * (t.w + t.gap), y: t.y, w: t.w, h: t.h };
  }

  private sideRect(i: number): Rect {
    const { side: s } = this.ctx.layout().closet;
    return { x: s.x + i * (s.w + s.gap), y: s.y, w: s.w, h: s.h };
  }

  /** i번째 칸의 자리. 다른 쪽에 있어 보이지 않으면 null */
  private tileRect(i: number): Rect | null {
    const t = this.view.tileBox(this.slot);
    const left = this.pager.place(Math.floor(i / this.perPage));
    if (left === null) return null;
    const k = i % this.perPage;
    return { x: left + t.x + (k % t.columns) * (t.w + t.gap), y: t.y + Math.floor(k / t.columns) * (t.h + t.gap), w: t.w, h: t.h };
  }

  private actor(): Actor {
    const { closet, layout } = this.ctx;
    const pose = this.mood ? poses[this.mood.pose](this.time - this.mood.since) : poses.ready(this.time);
    return { ...layout().closet.hero, pose, podium: true, outfit: closet.outfit(this.picked), holding: this.mood?.swap ? undefined : (this.show.old ?? this.dress).model };
  }

  /** 보여 줄 비행기: 외형을 고르는 중이면 보고 있는 것, 아니면 지금의 외형. */
  private get plane(): PlaneItem {
    return this.looking && this.picked.slot === 'plane' ? this.picked : this.ctx.closet.lookPlane;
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
    this.view.chosen(r);
    goldLabel(r, t, all, wallet.gold, L.gold.x, L.gold.y, type.body, 'right');
    this.view.plane(r, this.dress, this.time, this.fx.list);
    this.rack.list().forEach((item, i) => {
      const at = this.tileRect(i);
      if (at) this.view.tile(r, at, item, { picked: item === this.picked, worn: this.rack.isWorn(item), looking: this.looking });
    });
    pageDots(r, t, this.pager.pages, this.pager.page, { ...L.dots, x: centerX });
    this.view.info(r, this.picked, this.looking);
    if (this.raising) this.raiseButton.render(r);
    if (this.slot === 'plane') this.sides.render(r);
    this.buttons.render(r);
    slots.forEach((slot, i) => {
      if (closet.list(slot).some((item) => closet.isNew(item))) this.view.newDot(r, this.tabRect(i));
    });
  }
}
