import { planes } from '../../config/planes.js';
import { rank } from '../../config/rank.js';
import type { Rect, Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { Scroller } from '../../core/ui/Scroller.js';
import type { Slide } from '../../core/ui/WindowStack.js';
import type { GameContext } from '../GameContext.js';
import type { RankRow } from '../rank/IRankBoard.js';
import type { RankClub, RankSheet } from '../rank/RankClub.js';
import { planeSprite } from '../stage/PlaneView.js';
import { stamp } from '../stage/sprites.js';
import { GameWindow } from './GameWindow.js';

/** 랭킹 창: 멀리 간 순서의 목록과, 그 아래 늘 보이는 내 순위. 열 때마다 서버에 묻는다. */
export class RankWindow extends GameWindow {
  private sheet: RankSheet | null = null;
  private failed = false;
  private readonly scroller: Scroller;

  constructor(
    ctx: GameContext,
    private readonly club: RankClub,
  ) {
    super(ctx, ctx.text.rank.title);
    const { layout, text } = ctx;
    this.scroller = new Scroller(layout().rank.scroll);
    const place = (): Rect => {
      const { panel: p, close } = layout().rank;
      return { x: p.x + (p.w - close.w) / 2, y: p.y + p.h - close.bottom, w: close.w, h: close.h };
    };
    this.buttons.add(new CanvasButton(place, text.close, layout().secondaryButton), 'close', () => ctx.windows.close());
  }

  override onOpen(): void {
    super.onOpen();
    this.scroller.reset();
    this.sheet = null;
    this.failed = false;
    this.club.load().then(
      (sheet) => (this.sheet = sheet),
      () => (this.failed = true),
    );
  }

  override update(dt: number, tap: Vec2 | null, pressing: Vec2 | null, slide: Slide): void {
    super.update(dt, tap, pressing, slide);
    const { list, row } = this.ctx.layout().rank;
    const tall = (this.sheet?.rows.length ?? 0) * (row.h + row.gap) - row.gap;
    this.scroller.update(dt, slide.by.y, slide.touching, tall - list.h);
  }

  protected panel(): Rect {
    return this.ctx.layout().rank.panel;
  }

  protected override content(r: Renderer, p: Rect): void {
    const { rank: L } = this.ctx.layout();
    const { rank: words } = this.ctx.text;
    const { sheet } = this;
    if (!sheet) return this.say(r, p, this.failed ? words.offline : [words.loading]);
    if (sheet.rows.length === 0) this.say(r, p, [words.empty]);
    const c = r.ctx;
    c.save();
    c.beginPath();
    c.rect(p.x, p.y + L.list.y, p.w, L.list.h);
    c.clip();
    sheet.rows.forEach((row, i) => {
      const y = i * (L.row.h + L.row.gap) - this.scroller.offset;
      // 거리가 같으면 순위도 같다
      if (y > -L.row.h && y < L.list.h) this.row(r, p, p.y + L.list.y + y, sheet.rows.findIndex((q) => q.meters === row.meters) + 1, row);
    });
    c.restore();
    const { place, meters } = sheet.me;
    if (this.club.name) this.row(r, p, p.y + L.mine.y, place, { name: this.club.name, meters, plane: this.club.plane(), mine: true }, true);
  }

  private say(r: Renderer, p: Rect, lines: readonly string[]): void {
    const { rank: L, type } = this.ctx.layout();
    const y = p.y + L.list.y + L.list.h / 2;
    lines.forEach((line, i) => r.text(line, p.x + p.w / 2, y + i * L.lineGap, { size: type.label, color: this.ctx.config.theme.muted, align: 'center' }));
  }

  /** place가 0이면 아직 순위가 없다. framed는 목록 아래의 내 줄이다. */
  private row(r: Renderer, p: Rect, y: number, place: number, { name, meters, plane, mine }: RankRow, framed = false): void {
    const { config, layout, text } = this.ctx;
    const t = config.theme;
    const { rank: { row: L }, type } = layout();
    const x = p.x + L.x;
    const base = y + L.textY;
    r.roundRect(x, y, L.w, L.h, L.radius, mine ? t.gold : t.sky, framed ? t.navy : undefined, 3);
    const medal = rank.medals[place - 1];
    if (medal) r.circle(x + L.placeX, y + L.h / 2, L.medalR, medal, t.navy, 2.5);
    r.text(place > 0 ? String(place) : text.rank.noPlace, x + L.placeX, base, { size: type.label, color: t.navy, align: 'center', maxWidth: L.planeX - L.placeX });
    // 새 버전에만 있는 비행기는 그릴 수 없어 기본 비행기로 보인다
    const s = planeSprite(planes.some((d) => d.id === plane) ? plane : planes[0].id);
    stamp(r.ctx, s, x + L.planeX, y + L.h / 2, L.plane / s.size);
    r.text(name, x + L.nameX, base, { size: type.label, color: t.navy, maxWidth: L.nameW });
    r.text(`${meters.toLocaleString('ko-KR')}${text.meter}`, x + L.w - L.right, base, { size: type.label, color: mine ? t.navy : t.coral, align: 'right' });
  }
}
