import type { UiMoment } from '../../config/feedback.js';
import { flightText } from '../../config/text.js';
import type { Rect } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import type { GameContext } from '../GameContext.js';
import { GameWindow } from './GameWindow.js';
import { SettingsWindow } from './SettingsWindow.js';

export interface PauseActions {
  resume(): void;
  retry(): void;
  quit(): void;
}

/** 일시정지 창. 판을 끝내는 버튼은 실수로 눌러도 괜찮게 두 번 눌러야 한다. */
export class PauseWindow extends GameWindow {
  /** 한 번 눌러 둔 버튼. 다시 누르면 실행한다 */
  private armed: keyof PauseActions | null = null;

  constructor(
    ctx: GameContext,
    private readonly actions: PauseActions,
    private readonly flight: () => { sec: number; hits: number },
  ) {
    super(ctx, ctx.text.pause.title);
    const { layout, text } = ctx;
    const t = text.pause;
    const place = (i: number) => (): Rect => {
      const { x, y, w, h, gap } = layout().pause.button;
      return { x, y: y + i * (h + gap), w, h };
    };
    const settings = new SettingsWindow(ctx);
    const twice = (id: 'retry' | 'quit') => (): UiMoment => {
      if (this.armed === id) {
        actions[id]();
        return id === 'retry' ? 'start' : 'close';
      }
      this.armed = id;
      return 'warn';
    };
    const armedFace = (id: 'retry' | 'quit') => (): string => (this.armed === id ? text.confirmAgain : t[id]);
    const armedStyle = (id: 'retry' | 'quit') => () => (this.armed === id ? layout().goldButton : layout().secondaryButton);
    this.buttons
      .add(new CanvasButton(place(0), t.resume, () => ({ ...layout().primaryButton, fontSize: layout().type.emphasis })), 'close', () => actions.resume())
      .add(new CanvasButton(place(1), armedFace('retry'), armedStyle('retry')), 'tap', twice('retry'))
      .add(new CanvasButton(place(2), armedFace('quit'), armedStyle('quit')), 'tap', twice('quit'))
      .add(new CanvasButton(place(3), t.settings, layout().secondaryButton), 'open', () => {
        this.armed = null;
        ctx.windows.open(settings);
      });
  }

  override onOpen(): void {
    super.onOpen();
    this.armed = null;
  }

  /** 그냥 닫으면 곧바로 날게 되므로, 계속하기와 같이 셋을 세고 돌아간다. */
  override onBack(): void {
    this.ctx.cues.play('close');
    this.actions.resume();
  }

  protected panel(): Rect {
    return this.ctx.layout().pause.panel;
  }

  protected override content(r: Renderer, p: Rect): void {
    const { sec, hits } = this.flight();
    const { pause, type } = this.ctx.layout();
    r.text(flightText(this.ctx.text, sec, hits), p.x + p.w / 2, p.y + pause.flightY, { size: type.label, color: this.ctx.config.theme.muted, align: 'center' });
  }
}
