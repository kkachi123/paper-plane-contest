import type { UiMoment } from '../../config/feedback.js';
import type { IScene } from '../../core/IScene.js';
import type { Renderer } from '../../core/Renderer.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import type { Membership } from '../account/Membership.js';
import { TitleYard } from '../crowd/TitleYard.js';
import type { GameContext } from '../GameContext.js';
import type { RankClub } from '../rank/RankClub.js';
import { googleIcon } from '../view/icons.js';
import { label } from '../view/label.js';
import { LanguageSwitch } from '../view/LanguageSwitch.js';
import { LeavePrompt } from '../view/LeavePrompt.js';
import { LinkWindow } from '../windows/LinkWindow.js';
import { RankNameWindow } from '../windows/RankNameWindow.js';
import { SceneKeys } from './SceneKeys.js';

/** 저장된 것이 없는 기기에서 처음 한 번 나오는 화면: 구글과 게스트 가운데 고르고, 별명을 정한다. */
export class LoginScene implements IScene {
  private readonly yard: TitleYard;
  private readonly leave: LeavePrompt;
  private readonly buttons: ButtonGroup<UiMoment>;
  private readonly languages: LanguageSwitch;
  private naming: RankNameWindow | null;

  constructor(
    private readonly ctx: GameContext,
    private readonly members: Membership,
    private readonly club: RankClub,
  ) {
    const { layout, text, windows } = ctx;
    this.yard = new TitleYard(ctx);
    this.leave = new LeavePrompt(ctx);
    this.naming = new RankNameWindow(ctx, club, () => windows.close());
    const style = () => ({ ...layout().secondaryButton, fontSize: layout().login.fontSize });
    this.buttons = new ButtonGroup(ctx.cues)
      .add(new CanvasButton(() => layout().login.google, { icon: googleIcon, label: text.login.google }, style), 'open', () => windows.open(new LinkWindow(ctx, members)))
      .add(new CanvasButton(() => layout().login.guest, text.login.guest, style), 'tap', () => members.startAsGuest());
    this.languages = new LanguageSwitch(ctx, () => layout().login.language);
    this.languages.addTo(this.buttons);
  }

  enter(): void {
    this.ctx.music.play(this.ctx.config.music.home);
    this.ctx.input.consumeTap();
  }

  exit(): void {
    this.yard.clear();
    this.leave.clear();
  }

  /** 창이 떠 있는 동안에는 불리지 않는다. 그래서 고르고 난 뒤의 일은 창이 닫힌 다음에 이어진다. */
  update(dt: number): void {
    this.yard.update(dt);
    this.leave.update(dt);
    const { input } = this.ctx;
    input.consumeDragDelta();
    const tap = input.consumeTap();
    if (this.members.started) return this.goOn();
    if (!this.buttons.update(tap, input.pressing) && tap) this.yard.poke(tap);
  }

  onBack(): boolean {
    return this.leave.press();
  }

  render(r: Renderer): void {
    const { config: { theme: t }, layout, text } = this.ctx;
    const { login: L, type, centerX: cx } = layout();
    this.yard.render(r, L.titleDrop);
    if (!this.members.started) {
      this.buttons.render(r);
      this.languages.render(r);
      if (!this.leave.isOpen) label(r, t, text.login.note, cx, L.noteY, type.label);
    }
    this.leave.render(r);
    this.yard.speak(r);
  }

  /** 별명이 없으면 한 번 물어보고, 첫 화면으로 간다. */
  private goOn(): void {
    const { naming } = this;
    this.naming = null;
    if (naming && !this.club.name && navigator.onLine) this.ctx.windows.open(naming);
    else if (!this.ctx.scenes.isCovering) this.ctx.scenes.change(SceneKeys.title, undefined, { cover: false });
  }
}
