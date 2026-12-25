import type { ClosetItem, SlotId } from '../../config/closet.js';
import type { UiMoment } from '../../config/feedback.js';
import type { IScene } from '../../core/IScene.js';
import { pointInRect, type Rect, type Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import { CanvasButton, type ButtonStyle } from '../../core/ui/CanvasButton.js';
import { poses, type PoseId } from '../character/poses.js';
import type { GameContext } from '../GameContext.js';
import { Scenery } from '../scenery/Scenery.js';
import { emptyFrame, type Actor } from '../stage/StageFrame.js';
import { ClosetView } from '../view/ClosetView.js';
import { goldLabel } from '../view/goldLabel.js';
import { label } from '../view/label.js';
import { SceneKeys } from './SceneKeys.js';

const SLOTS: readonly SlotId[] = ['plane', 'band', 'suit', 'hair'];

/** 비행기와 옷을 고르는 화면. 가진 것은 누르면 바로 갈아입고, 없는 것은 걸쳐 보고 살 수 있다. */
export class ClosetScene implements IScene {
  private readonly scenery = new Scenery();
  private readonly buttons: ButtonGroup<UiMoment>;
  private readonly view: ClosetView;
  private slot: SlotId = 'plane';
  private picked: ClosetItem;
  private time = 0;
  /** 갈아입은 뒤 잠깐 짓는 자세 */
  private mood: { pose: PoseId; since: number } | null = null;

  constructor(private readonly ctx: GameContext) {
    const { layout, text, scenes, closet } = ctx;
    this.picked = closet.worn(this.slot);
    this.view = new ClosetView(ctx);
    this.buttons = new ButtonGroup(ctx.cues)
      .add(new CanvasButton(() => layout().closet.action, () => this.view.actionText(this.picked), () => this.actionStyle()), 'start', () => this.act())
      .add(new CanvasButton(() => layout().closet.toTitle, text.toTitle, layout().secondaryButton), 'tap', () => scenes.change(SceneKeys.title));
    SLOTS.forEach((slot, i) =>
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
    this.leaveSlot();
  }

  update(dt: number): void {
    this.time += dt;
    if (this.mood && this.time - this.mood.since > this.ctx.layout().closet.moodSec) this.mood = null;
    const { input } = this.ctx;
    input.consumeDragDelta();
    const tap = input.consumeTap();
    if (!this.buttons.update(tap, input.pressing) && tap) this.pick(tap);
  }

  private open(slot: SlotId): void {
    this.leaveSlot();
    this.slot = slot;
    this.picked = this.ctx.closet.worn(slot);
  }

  /** 보고 있던 칸의 새것 표시를 지운다. */
  private leaveSlot(): void {
    this.ctx.closet.markSeen(this.slot);
  }

  private pick(tap: Vec2): void {
    const { closet, cues } = this.ctx;
    const item = closet.list(this.slot).find((_, i) => pointInRect(tap, this.tileRect(i)));
    if (!item) return;
    this.picked = item;
    if (closet.worn(this.slot) === item) cues.play('tap');
    else if (closet.wear(item)) this.dressed('gotIt', 'wear');
    else cues.play('step');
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

  private buy(): UiMoment {
    if (!this.ctx.closet.buy(this.picked)) return 'deny';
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

  private tileRect(i: number): Rect {
    const { tile: t } = this.ctx.layout().closet;
    return { x: t.x + (i % t.columns) * (t.w + t.gap), y: t.y + Math.floor(i / t.columns) * (t.h + t.gap), w: t.w, h: t.h };
  }

  private actor(): Actor {
    const { closet, layout } = this.ctx;
    const pose = this.mood ? poses[this.mood.pose](this.time - this.mood.since) : poses.ready(this.time);
    return { ...layout().closet.hero, pose, podium: true, outfit: closet.outfit(this.picked), holding: this.mood ? undefined : this.plane.model };
  }

  /** 보여 줄 비행기: 고르는 중이면 그것, 아니면 지금 타는 것. */
  private get plane(): Extract<ClosetItem, { slot: 'plane' }> {
    return this.picked.slot === 'plane' ? this.picked : this.ctx.closet.plane;
  }

  render(r: Renderer): void {
    const { config: { theme: t }, text, wallet, closet, layout, stage } = this.ctx;
    const all = layout();
    const { closet: L, type, centerX } = all;
    stage.render({ ...emptyFrame(this.scenery), time: this.time, dim: t.resultDim, actor: this.actor() });
    label(r, t, text.closet.title, centerX, L.titleY, type.distance, { color: t.gold });
    goldLabel(r, t, all, wallet.gold, L.gold.x, L.gold.y, type.body, 'right');
    this.view.plane(r, this.plane, this.time);
    closet.list(this.slot).forEach((item, i) => this.view.tile(r, this.tileRect(i), item, item === this.picked));
    this.view.info(r, this.picked);
    this.buttons.render(r);
    SLOTS.forEach((slot, i) => {
      if (closet.list(slot).some((item) => closet.isNew(item))) this.view.newDot(r, this.tabRect(i));
    });
  }
}
