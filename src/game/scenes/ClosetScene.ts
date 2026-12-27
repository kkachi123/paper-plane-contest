import { slots, type PlaneItem, type SlotId } from '../../config/closet.js';
import type { UiMoment } from '../../config/feedback.js';
import type { IScene } from '../../core/IScene.js';
import { pointInRect, type Rect, type Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import { CanvasButton, type ButtonStyle } from '../../core/ui/CanvasButton.js';
import { Pager } from '../../core/ui/Pager.js';
import { poses, type PoseId } from '../character/poses.js';
import { LookRack, SlotRack, type Choice, type IRack } from '../closet/racks.js';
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

/** 비행기와 옷을 고르는 화면. 가진 것은 누르면 바로 갈아입고, 없는 것은 걸쳐 보고 살 수 있다. 가진 비행기는 능력을 키울 수 있고, 외형만 다른 비행기로 바꿀 수도 있다. */
export class ClosetScene implements IScene {
  private readonly scenery = new Scenery();
  private readonly buttons: ButtonGroup<UiMoment>;
  private readonly raiseButton: ButtonGroup<UiMoment>;
  /** 비행기 칸 위의 능력, 외형 버튼 */
  private readonly sides: ButtonGroup<UiMoment>;
  private readonly view: ClosetView;
  private readonly pager: Pager;
  private readonly fx: FxSystem;
  private readonly dust: FlairDust;
  private readonly show: RaiseShow;
  private slot: SlotId = 'plane';
  private rack: IRack;
  private readonly looks: LookRack;
  private picked: Choice;
  private time = 0;
  /** 갈아입은 뒤 잠깐 짓는 자세 */
  private mood: { pose: PoseId; since: number } | null = null;

  constructor(private readonly ctx: GameContext) {
    const { layout, text, scenes, closet } = ctx;
    this.looks = new LookRack(closet);
    this.rack = new SlotRack(closet, this.slot);
    this.picked = this.wornChoice();
    this.fx = new FxSystem(ctx.config.fx, layout().closet.gold);
    this.dust = new FlairDust(this.fx);
    this.show = new RaiseShow(this.fx, ctx.config.fx, ctx.config.world.width);
    this.view = new ClosetView(ctx, this.show);
    this.pager = new Pager(layout().closet.pager);
    this.raiseButton = new ButtonGroup(ctx.cues).add(new CanvasButton(() => this.view.raiseRect(), text.closet.raise, () => (ctx.hangar.canRaise(closet.plane) ? layout().goldButton : layout().mutedButton)), 'bought', () => this.raise());
    this.buttons = new ButtonGroup(ctx.cues)
      .add(new CanvasButton(() => layout().closet.action, () => this.view.actionText(this.picked.item), () => this.actionStyle()), 'start', () => this.act())
      .add(new CanvasButton(() => layout().closet.toTitle, text.toTitle, layout().secondaryButton), 'tap', () => scenes.change(SceneKeys.title));
    const side = (i: number, looking: boolean, face: string): CanvasButton => new CanvasButton(() => this.sideRect(i), face, () => (this.looking === looking ? layout().closet.tabOn : layout().closet.tabOff));
    this.sides = new ButtonGroup(ctx.cues)
      .add(side(0, false, text.closet.sides.ability), 'tap', () => this.open('plane'))
      .add(side(1, true, text.closet.sides.look), 'tap', () => this.open('plane', this.looks));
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
    this.leaveSlot();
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

  private open(slot: SlotId, rack: IRack = new SlotRack(this.ctx.closet, slot)): void {
    this.leaveSlot();
    this.show.stop();
    this.slot = slot;
    this.rack = rack;
    this.picked = this.wornChoice();
    const list = rack.list();
    this.pager.open(Math.ceil(list.length / this.perPage), Math.floor(list.findIndex((c) => this.isPicked(c)) / this.perPage));
  }

  private wornChoice(): Choice {
    const list = this.rack.list();
    return list.find((c) => this.rack.isWorn(c)) ?? list[0];
  }

  /** 목록은 그때그때 만들므로 내용으로 견준다. */
  private isPicked({ item, same }: Choice): boolean {
    return this.picked.item === item && this.picked.same === same;
  }

  /** 외형을 고르는 중이다. */
  private get looking(): boolean {
    return this.rack === this.looks;
  }

  private get perPage(): number {
    const { columns, rows } = this.ctx.layout().closet.tile;
    return columns * rows;
  }

  /** 설명 칸에 강화 버튼이 있는지: 가진 비행기를 보고 있고 더 키울 수 있을 때 */
  private get raising(): boolean {
    const { item } = this.picked;
    return !this.looking && item.slot === 'plane' && this.ctx.closet.owns(item) && this.ctx.hangar.next(item) !== null;
  }

  private raise(): UiMoment {
    const { hangar, closet: { plane } } = this.ctx;
    const before = this.dressOf(plane);
    if (!hangar.raise(plane)) return 'deny';
    this.show.start(before, { at: () => this.view.planeAt(this.time), grand: !hangar.next(plane) });
    this.dressed('hype');
    return hangar.next(plane) ? 'bought' : 'enhanceGrand';
  }

  /** 보고 있던 칸의 새것 표시를 지운다. */
  private leaveSlot(): void {
    this.ctx.closet.markSeen(this.slot);
  }

  private pick(tap: Vec2): void {
    const { rack, ctx: { cues } } = this;
    const choice = rack.list().find((_, i) => {
      const at = this.tileRect(i);
      return at !== null && pointInRect(tap, at);
    });
    if (!choice) return;
    if (!this.isPicked(choice)) this.show.stop();
    this.picked = choice;
    if (rack.isWorn(choice)) cues.play('tap');
    else if (rack.wear(choice)) this.dressed('gotIt', 'wear');
    else cues.play('step');
  }

  private actionStyle(): ButtonStyle {
    const { closet, layout } = this.ctx;
    if (closet.owns(this.picked.item)) return layout().closet.go;
    return closet.canBuy(this.picked.item) ? layout().goldButton : layout().mutedButton;
  }

  /** 가진 것을 보고 있으면 던지러 가고, 아니면 산다. */
  private act(): UiMoment | void {
    if (!this.ctx.closet.owns(this.picked.item)) return this.buy();
    this.ctx.scenes.change(SceneKeys.play);
  }

  /** 사서 바로 쓴다. */
  private buy(): UiMoment {
    if (!this.ctx.closet.buy(this.picked.item)) return 'deny';
    this.rack.wear(this.picked);
    this.dressed('hype');
    return 'bought';
  }

  private dressed(pose: PoseId, cue?: UiMoment): void {
    this.mood = { pose, since: this.time };
    if (cue) this.ctx.cues.play(cue);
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
    return { ...layout().closet.hero, pose, podium: true, outfit: closet.outfit(this.picked.item), holding: this.mood ? undefined : (this.show.old ?? this.dress).model };
  }

  /** 보여 줄 모습: 언제나 실제로 날아갈 외형이다. 아직 없는 비행기를 보고 있으면 그것을, 방금 키웠으면 키운 비행기를 잠깐 보여 준다. */
  private get dress(): Dress {
    const { closet } = this.ctx;
    const { item } = this.picked;
    if (item.slot === 'plane' && !closet.owns(item)) return this.dressOf(item);
    return this.dressOf(this.show.busy ? closet.plane : closet.lookPlane);
  }

  /** 그 비행기의 지금 단계 모습. */
  private dressOf(plane: PlaneItem): Dress {
    const { hangar } = this.ctx;
    return { model: hangar.model(plane), flair: hangar.flair(plane) };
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
    this.rack.list().forEach((choice, i) => {
      const at = this.tileRect(i);
      if (at) this.view.tile(r, at, choice, this.isPicked(choice), this.rack.isWorn(choice));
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
