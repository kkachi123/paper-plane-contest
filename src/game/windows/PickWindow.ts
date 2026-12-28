import type { UiMoment } from '../../config/feedback.js';
import type { Rect } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import type { Membership, SaveChoice, SaveSide } from '../account/Membership.js';
import type { GameContext } from '../GameContext.js';
import { googleIcon } from '../view/icons.js';
import { GameWindow } from './GameWindow.js';

const SIDES: readonly SaveSide[] = ['device', 'cloud'];
const MINUTE = 60_000;

/** 이 기기와 구글 양쪽에 저장이 있을 때 하나를 고르는 창. 고르지 않은 쪽은 사라지므로 두 번 눌러야 한다. */
export class PickWindow extends GameWindow {
  private readonly choices: Record<SaveSide, SaveChoice> | null;
  private armed: SaveSide | null = null;
  private busy = false;
  private failed = false;

  constructor(
    ctx: GameContext,
    private readonly members: Membership,
  ) {
    super(ctx, ctx.text.account.pick.title);
    this.choices = members.choices;
    const { layout, text } = ctx;
    const { pick } = text.account;
    for (const side of SIDES) {
      const face = (): string => (this.armed !== side ? pick.use : this.busy ? pick.busy : pick.again);
      const style = () => (this.busy ? layout().mutedButton : this.armed === side ? layout().goldButton : layout().secondaryButton);
      this.buttons.add(new CanvasButton(() => this.buttonRect(side), face, style), 'tap', () => this.press(side));
    }
  }

  override onBack(): void {
    if (this.busy) return this.ctx.cues.play('limit');
    this.members.cancel();
    super.onBack();
  }

  protected panel(): Rect {
    return this.ctx.layout().pick.panel;
  }

  protected override content(r: Renderer, p: Rect): void {
    const { config: { theme: t }, layout, text } = this.ctx;
    const { pick: L, type } = layout();
    const { pick } = text.account;
    if (this.choices) for (const side of SIDES) this.card(r, side, this.choices[side]);
    r.text(this.failed ? pick.failed : pick.note, p.x + p.w / 2, p.y + L.noteY, { size: type.label, color: t.coral, align: 'center' });
  }

  private card(r: Renderer, side: SaveSide, { summary: s, at }: SaveChoice): void {
    const { config: { theme: t }, layout, text } = this.ctx;
    const { pick: L, type } = layout();
    const { pick } = text.account;
    const { x, y, w, h } = this.cardRect(side);
    r.roundRect(x, y, w, h, L.card.radius, t.sky, t.navy, 3);
    const left = x + L.card.pad;
    const onCloud = side === 'cloud';
    if (onCloud) googleIcon(r, left + L.mark / 2, y + L.titleY - L.mark * 0.35, L.mark, t.navy);
    r.text(pick[side], left + (onCloud ? L.mark + 8 : 0), y + L.titleY, { size: type.body, color: t.navy });
    r.text(this.when(at), x + w - L.card.pad, y + L.titleY, { size: type.small, color: t.muted, align: 'right' });
    const rows = [
      [pick.best, `${s.best.toLocaleString('ko-KR')}${text.meter}`],
      [pick.gold, s.gold.toLocaleString('ko-KR')],
      [pick.planes, pick.plane.replace('{n}', String(s.planes))],
      [pick.dex, `${Math.floor(s.dex * 100)}%`],
    ];
    rows.forEach(([name, value], i) => {
      const cx = left + (i % 2) * L.cell.gapX;
      const cy = y + L.cell.y + Math.floor(i / 2) * L.cell.gapY;
      r.text(name, cx, cy, { size: type.small, color: t.muted });
      r.text(value, cx + L.cell.valueX, cy, { size: type.label, color: t.navy, maxWidth: L.cell.gapX - L.cell.valueX - 4 });
    });
  }

  private when(at: number): string {
    const { when } = this.ctx.text.account;
    if (at <= 0) return '';
    if (Date.now() - at < 10 * MINUTE) return when.now;
    const day = (ms: number): number => new Date(ms).setHours(0, 0, 0, 0);
    const days = Math.round((day(Date.now()) - day(at)) / (24 * 60 * MINUTE));
    return days <= 0 ? when.today : days === 1 ? when.yesterday : when.days.replace('{n}', String(days));
  }

  private cardRect(side: SaveSide): Rect {
    const { panel: p, card } = this.ctx.layout().pick;
    return { x: p.x + card.x, y: p.y + card.y[SIDES.indexOf(side)], w: card.w, h: card.h };
  }

  private buttonRect(side: SaveSide): Rect {
    const c = this.cardRect(side);
    const { button: b } = this.ctx.layout().pick;
    return { x: c.x + b.x, y: c.y + b.y, w: b.w, h: b.h };
  }

  private press(side: SaveSide): UiMoment | void {
    if (this.busy) return 'limit';
    if (this.armed !== side) {
      this.armed = side;
      return 'warn';
    }
    this.busy = true;
    this.failed = false;
    this.members.choose(side).then(
      () => this.ctx.windows.close(),
      () => {
        this.busy = false;
        this.failed = true;
      },
    );
  }
}
