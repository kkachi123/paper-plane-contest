import { crowd as crowdCfg } from '../../config/crowd.js';
import type { UiMoment } from '../../config/feedback.js';
import type { IScene } from '../../core/IScene.js';
import type { Rect, Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { Crowd } from '../crowd/Crowd.js';
import { Reactions } from '../crowd/Reactions.js';
import type { GameContext } from '../GameContext.js';
import type { RankClub } from '../rank/RankClub.js';
import type { RunEarnings } from '../records/RunSettlement.js';
import { Scenery } from '../scenery/Scenery.js';
import { emptyFrame } from '../stage/StageFrame.js';
import { gearIcon, trophyIcon } from '../view/icons.js';
import { SpeechBubble } from '../view/SpeechBubble.js';
import { label } from '../view/label.js';
import { newDot } from '../view/tile.js';
import { CareerWindow } from '../windows/CareerWindow.js';
import { RankNameWindow } from '../windows/RankNameWindow.js';
import { RankWindow } from '../windows/RankWindow.js';
import { SettingsWindow } from '../windows/SettingsWindow.js';
import { SceneKeys } from './SceneKeys.js';

/** 운동장에 모인 아이들 틈에서 주인공이 비행기를 치켜들고 있는 첫 화면. */
export class TitleScene implements IScene {
  private readonly scenery = new Scenery();
  private readonly buttons: ButtonGroup<UiMoment>;
  private readonly crowd: Crowd;
  private readonly reactions = new Reactions();
  private readonly bubble: SpeechBubble;
  private time = 0;
  /** 게임을 켰을 때 주인공이 전하는 말. 화면을 떠나면 사라진다 */
  private news = '';
  /** 이때까지 뒤로 가기를 다시 누르면 게임을 끈다 */
  private leaveUntil = 0;

  /** bossOrder: "내 기록"에 보여 줄 보스 목록(나오는 순서). recovered: 도중에 꺼진 지난 판에서 넣어 준 것 */
  constructor(
    private readonly ctx: GameContext,
    bossOrder: readonly string[],
    recovered: RunEarnings | null,
  ) {
    const { layout, text, scenes, windows } = ctx;
    const settings = new SettingsWindow(ctx);
    const career = new CareerWindow(ctx, bossOrder);
    this.buttons = new ButtonGroup(ctx.cues)
      .add(new CanvasButton(() => layout().title.start, text.start, layout().primaryButton), 'start', () => scenes.change(SceneKeys.play, undefined, { cover: false }))
      .add(new CanvasButton(() => this.menuRect(0), text.closet.button, () => (ctx.closet.hasNews ? layout().goldButton : layout().secondaryButton)), 'tap', () => scenes.change(SceneKeys.closet))
      .add(new CanvasButton(() => this.menuRect(1), text.upgrade.button, () => (ctx.upgrades.anyAffordable ? layout().goldButton : layout().secondaryButton)), 'tap', () => scenes.change(SceneKeys.upgrade))
      .add(new CanvasButton(() => this.menuRect(2), text.dex.button, layout().secondaryButton), 'tap', () => scenes.change(SceneKeys.dex))
      .add(new CanvasButton(() => this.menuRect(3), text.records, layout().secondaryButton), 'open', () => windows.open(career))
      .add(new CanvasButton(() => layout().title.settings, { icon: gearIcon }, layout().secondaryButton), 'open', () => windows.open(settings));
    if (ctx.rank) this.addRank(ctx.rank);
    this.bubble = new SpeechBubble(ctx.config.theme, layout);
    this.crowd = new Crowd(ctx.config.intro, () => ctx.hangar.model(ctx.closet.lookPlane));
    if (recovered && recovered.gold > 0) this.news = text.recovered.replace('{n}', recovered.gold.toLocaleString('ko-KR'));
  }

  /** 참가하기 전에는 별명 정하기를, 참가한 뒤에는 순위를 연다. */
  private addRank(club: RankClub): void {
    const { layout, windows } = this.ctx;
    const board = new RankWindow(this.ctx, club);
    const naming = new RankNameWindow(this.ctx, club, () => {
      windows.close();
      windows.open(board);
    });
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
  }

  exit(): void {
    this.news = '';
    this.leaveUntil = 0;
    this.reactions.clear();
  }

  update(dt: number): void {
    this.time += dt;
    const { input } = this.ctx;
    input.consumeDragDelta();
    this.reactions.update(dt);
    const tap = input.consumeTap();
    if (!this.buttons.update(tap, input.pressing) && tap) this.poke(tap);
  }

  /** 처음 누르면 물어보고, 그 말이 떠 있는 동안 다시 누르면 게임을 끄게 둔다. */
  onBack(): boolean {
    if (this.time < this.leaveUntil) return false;
    this.leaveUntil = this.time + this.ctx.layout().title.leave.sec;
    this.ctx.cues.play('warn');
    return true;
  }

  private poke(p: Vec2): void {
    const { hero, crowd } = this.ctx.layout().title;
    const who = this.crowd.at(p, hero, crowd);
    if (who) this.ctx.cues.play(this.reactions.poke(who.id, who.hero ? 'hero' : 'kid', this.crowd.ids(hero, crowd)).cue);
  }

  render(r: Renderer): void {
    const { text } = this.ctx;
    const { theme: t } = this.ctx.config;
    const { title: L, type, centerX: cx } = this.ctx.layout();
    this.ctx.stage.render({
      ...emptyFrame(this.scenery),
      time: this.time,
      crowd: this.crowd.waiting(this.time, L.hero, L.crowd, this.reactions),
      flock: this.crowd.slipped(L.hero, L.crowd, this.reactions),
    });
    label(r, t, text.titleTop, cx, L.topY, type.title, { color: t.gold });
    label(r, t, text.titleBottom, cx, L.bottomY, type.title);
    text.question.forEach((line, i) => label(r, t, line, cx, L.questionY + i * L.questionGap, type.body));
    this.buttons.render(r);
    if (this.ctx.closet.newAbilities.length > 0) newDot(r, t, this.menuRect(1));
    const speech = this.crowd.speech(L.hero, L.crowd, this.reactions);
    if (this.news && speech.length === 0) this.bubble.above(r, this.news, L.hero.x, L.hero.y - L.hero.size * crowdCfg.speechUp);
    for (const s of speech) this.bubble.above(r, s.line, s.x, s.y);
    const best = this.ctx.best.value;
    if (this.time < this.leaveUntil) this.askLeave(r);
    else if (best > 0) label(r, t, `${text.best} ${best.toLocaleString('ko-KR')}${text.meter}`, cx, L.bestY, type.label);
  }
  private askLeave(r: Renderer): void {
    const { config: { theme: t }, text } = this.ctx;
    const { title: { leave: L }, type, centerX: cx } = this.ctx.layout();
    const w = r.measure(text.leave, type.body) + L.padX * 2;
    r.roundRect(cx - w / 2, L.y, w, L.h, L.h / 2, t.navy);
    r.text(text.leave, cx, L.y + L.textY, { size: type.body, color: t.white, align: 'center' });
  }
}
