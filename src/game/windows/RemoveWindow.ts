import type { UiMoment } from '../../config/feedback.js';
import type { Rect } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import type { Membership } from '../account/Membership.js';
import type { GoogleKey } from '../cloud/ICloud.js';
import type { GameContext } from '../GameContext.js';
import { GameWindow } from './GameWindow.js';

/** note: 처음. ask: 구글로 다시 로그인해야 한다. busy: 지우는 중 */
type Step = 'note' | 'ask' | 'busy' | 'other' | 'failed';

/** 계정을 지우기 전에 한 번 더 묻는 창. 다 지우면 게임이 처음부터 다시 열린다. */
export class RemoveWindow extends GameWindow {
  private step: Step = 'note';

  constructor(
    ctx: GameContext,
    private readonly members: Membership,
    /** 지우려고 구글에 다녀왔으면 그 열쇠 */
    private key: GoogleKey | null = null,
  ) {
    super(ctx, ctx.text.account.removal.title);
    const { layout, text } = ctx;
    const { removal } = text.account;
    const place = (id: 'close' | 'remove') => (): Rect => {
      const { panel: p, [id]: b } = layout().removal;
      return { x: p.x + b.x, y: p.y + b.y, w: b.w, h: b.h };
    };
    const face = (): string => (this.step === 'busy' ? removal.busy : this.step === 'ask' || this.step === 'other' ? removal.confirm : removal.remove);
    this.buttons
      .add(new CanvasButton(place('close'), text.close, layout().secondaryButton), 'close', () => (this.step === 'busy' ? 'limit' : ctx.windows.close()))
      .add(new CanvasButton(place('remove'), face, () => (this.step === 'busy' ? layout().mutedButton : layout().secondaryButton)), 'tap', () => this.press());
  }

  override onBack(): void {
    if (this.step === 'busy') this.ctx.cues.play('limit');
    else super.onBack();
  }

  protected panel(): Rect {
    return this.ctx.layout().removal.panel;
  }

  protected override content(r: Renderer, p: Rect): void {
    const { config: { theme: t }, layout, text } = this.ctx;
    const { removal: L, type } = layout();
    const { removal } = text.account;
    const cx = p.x + p.w / 2;
    removal.lines.forEach((line, i) => r.text(line, cx, p.y + L.lineY + i * L.lineGap, { size: type.label, color: t.navy, align: 'center' }));
    r.text(removal[this.step === 'busy' ? 'note' : this.step], cx, p.y + L.noteY, { size: type.label, color: t.coral, align: 'center' });
  }

  private press(): UiMoment | void {
    if (this.step === 'busy') return 'limit';
    const again = this.step === 'ask' || this.step === 'other';
    this.step = 'busy';
    void this.run(again);
  }

  private async run(again: boolean): Promise<void> {
    try {
      const key = again ? await this.members.ask('remove') : this.key;
      this.key = null;
      if (again && !key) {
        this.step = 'ask';
        return;
      }
      const result = await this.members.remove(key ?? undefined);
      if (result !== 'done') this.step = result;
    } catch (e) {
      console.warn(e);
      this.step = 'failed';
    }
  }
}
