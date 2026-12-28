import type { UiMoment } from '../../config/feedback.js';
import type { IScene } from '../../core/IScene.js';
import type { Rect } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import type { IWindow } from '../../core/ui/WindowStack.js';
import { TitleYard } from '../crowd/TitleYard.js';
import type { GameContext } from '../GameContext.js';
import type { RankClub } from '../rank/RankClub.js';
import type { RunEarnings } from '../records/RunSettlement.js';
import { gearIcon, trophyIcon } from '../view/icons.js';
import { label } from '../view/label.js';
import { LeavePrompt } from '../view/LeavePrompt.js';
import { newDot } from '../view/tile.js';
import { CareerWindow } from '../windows/CareerWindow.js';
import { PickWindow } from '../windows/PickWindow.js';
import { RankNameWindow } from '../windows/RankNameWindow.js';
import { RankWindow } from '../windows/RankWindow.js';
import { SettingsWindow } from '../windows/SettingsWindow.js';
import { SceneKeys } from './SceneKeys.js';

/** 첫 화면: 던지기와 다른 화면으로 가는 버튼들. */
export class TitleScene implements IScene {
  private readonly buttons: ButtonGroup<UiMoment>;
  private readonly yard: TitleYard;
  private readonly leave: LeavePrompt;
  /** 게임을 켰을 때 주인공이 전하는 말. 화면을 떠나면 사라진다 */
  private news = '';
  /** 다른 기기의 저장을 이번에 왔을 때 이미 물어봤다 */
  private asked = false;

  /** bossOrder: "내 기록"에 보여 줄 보스 목록(나오는 순서). recovered: 도중에 꺼진 지난 판에서 넣어 준 것 */
  constructor(
    private readonly ctx: GameContext,
    bossOrder: readonly string[],
    recovered: RunEarnings | null,
  ) {
    const { layout, text, scenes, windows } = ctx;
    const settings = new SettingsWindow(ctx, { language: true });
    const career = new CareerWindow(ctx, bossOrder);
    this.buttons = new ButtonGroup(ctx.cues)
      .add(new CanvasButton(() => layout().title.start, text.start, layout().primaryButton), 'start', () => scenes.change(SceneKeys.play, undefined, { cover: false }))
      .add(new CanvasButton(() => this.menuRect(0), text.closet.button, () => (ctx.closet.hasNews ? layout().goldButton : layout().secondaryButton)), 'tap', () => scenes.change(SceneKeys.closet))
      .add(new CanvasButton(() => this.menuRect(1), text.upgrade.button, () => (ctx.upgrades.anyAffordable ? layout().goldButton : layout().secondaryButton)), 'tap', () => scenes.change(SceneKeys.upgrade))
      .add(new CanvasButton(() => this.menuRect(2), text.dex.button, layout().secondaryButton), 'tap', () => scenes.change(SceneKeys.dex))
      .add(new CanvasButton(() => this.menuRect(3), text.records, layout().secondaryButton), 'open', () => windows.open(career))
      .add(new CanvasButton(() => layout().title.settings, { icon: gearIcon }, layout().secondaryButton), 'open', () => windows.open(settings));
    if (ctx.rank) this.addRank(ctx.rank);
    this.yard = new TitleYard(ctx);
    this.leave = new LeavePrompt(ctx);
    if (recovered && recovered.gold > 0) this.news = text.recovered.replace('{n}', recovered.gold.toLocaleString('ko-KR'));
  }

  /** 참가하기 전에는 별명 정하기를, 참가한 뒤에는 순위를 연다. */
  private addRank(club: RankClub): void {
    const { layout, windows } = this.ctx;
    const swap = (to: IWindow): void => {
      windows.close();
      windows.open(to);
    };
    const board: RankWindow = new RankWindow(this.ctx, club, () => swap(naming));
    const naming: RankNameWindow = new RankNameWindow(this.ctx, club, () => swap(board));
    this.buttons.add(new CanvasButton(() => layout().title.rank, { icon: trophyIcon }, layout().secondaryButton), 'open', () => windows.open(club.name ? board : naming));
  }

  /** 아래쪽 버튼 줄의 i번째 자리 */
  private menuRect(i: number): Rect {
    const { x, y, w, h, gap } = this.ctx.layout().title.menu;
    return { x: x + i * (w + gap), y, w, h };
  }

  enter(): void {
    this.ctx.music.play(this.ctx.config.music.home);
    this.ctx.input.consumeTap();
    this.ctx.input.consumeDragDelta();
    this.asked = false;
  }

  exit(): void {
    this.news = '';
    this.leave.clear();
    this.yard.clear();
  }

  update(dt: number): void {
    const { input } = this.ctx;
    input.consumeDragDelta();
    this.yard.update(dt);
    this.leave.update(dt);
    const tap = input.consumeTap();
    if (!this.buttons.update(tap, input.pressing) && tap) this.yard.poke(tap);
    this.meetOther();
  }

  /** 다른 기기에서 이어 한 저장이 서버에 있으면, 불러오거나 고르게 한다. */
  private meetOther(): void {
    const { members, windows } = this.ctx;
    if (!members || this.asked || windows.isOpen || this.ctx.scenes.isChanging || !members.meetsOther()) return;
    this.asked = true;
    windows.open(new PickWindow(this.ctx, members));
  }

  onBack(): boolean {
    return this.leave.press();
  }

  render(r: Renderer): void {
    const { text } = this.ctx;
    const { theme: t } = this.ctx.config;
    const { title: L, type, centerX: cx } = this.ctx.layout();
    this.yard.render(r);
    this.buttons.render(r);
    if (this.ctx.closet.newAbilities.length > 0) newDot(r, t, this.menuRect(1));
    this.yard.speak(r, this.news);
    const best = this.ctx.best.value;
    if (best > 0 && !this.leave.isOpen) label(r, t, `${text.best} ${best.toLocaleString('ko-KR')}${text.meter}`, cx, L.bestY, type.label);
    this.leave.render(r);
  }
}
