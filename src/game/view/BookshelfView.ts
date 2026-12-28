import { bookLooks, bookShow, shelfLook as wood } from '../../config/bookshelf.js';
import { dexVolumes, type DexBookId } from '../../config/dex.js';
import { lerp, pointInRect, type Rect, type Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import type { BookShow } from '../dex/BookShow.js';
import type { GameContext } from '../GameContext.js';
import { label } from './label.js';

/** 책장과 책, 펼친 종이를 그린다. 종이에 무엇이 적히는지는 모른다. */
export class BookshelfView {
  constructor(
    private readonly ctx: GameContext,
    /** 책등에 적는 모은 수 */
    private readonly countText: (book: DexBookId) => string,
  ) {}

  /** 누른 자리의 책. 없으면 null */
  bookAt(p: Vec2): DexBookId | null {
    return dexVolumes.flatMap(({ books }, v) => books.filter((_, i) => pointInRect(p, this.slot(v, i))))[0] ?? null;
  }

  /** 책장. 꺼낸 책(out)의 자리는 비워 둔다. */
  shelf(r: Renderer, out: DexBookId | null): void {
    const { config: { theme: t } } = this.ctx;
    const { dex: { shelf: L }, type } = this.ctx.layout();
    r.roundRect(L.x, L.y, L.w, L.h, L.radius, wood.frame, t.navy, 3);
    r.roundRect(L.x - L.crown.out, L.y - L.crown.h / 2, L.w + L.crown.out * 2, L.crown.h, L.crown.h / 3, wood.light, t.navy, 3);
    dexVolumes.forEach(({ name, books }, v) => {
      const c = this.cell(v);
      r.roundRect(c.x, c.y, c.w, c.h, 4, wood.back, t.navy, 3);
      // 위 판의 그늘
      r.withAlpha(0.28, () => r.roundRect(c.x + 1.5, c.y + 1.5, c.w - 3, L.shade, 2, wood.shade));
      // 한 탄뿐이면 이름은 적지 않는다
      if (dexVolumes.length > 1) label(r, t, name, c.x + c.w / 2, c.y + L.nameY, type.label);
      books.forEach((book, i) => {
        if (book !== out) this.spine(r, book, this.slot(v, i));
        else r.withAlpha(0.35, () => r.roundRect(this.slot(v, i).x, this.slot(v, i).y, L.book.w, L.book.h, L.book.radius, wood.shade));
      });
      // 책이 서 있는 선반
      r.roundRect(c.x - 4, c.y + c.h - L.board / 2, c.w + 8, L.board, 4, wood.light, t.navy, 3);
    });
  }

  /** 책장과 펼친 자리 사이의 책. 펼쳐지는 동안에는 page가 그리는 종이가 표지 밑으로 보인다. */
  moving(r: Renderer, book: DexBookId, show: BookShow, page: () => void): void {
    const { page: P, shelf: L } = this.ctx.layout().dex;
    const [pull, turn, cover] = [show.part('pull'), show.part('turn'), show.part('cover')];
    const v = dexVolumes.findIndex(({ books }) => books.includes(book));
    const s = this.slot(v, dexVolumes[v].books.indexOf(book));
    const grow = 1 + bookShow.grow * pull;
    const near = { x: s.x - (L.book.w * (grow - 1)) / 2, y: s.y - bookShow.lift * pull - (s.h * (grow - 1)) / 2, h: s.h * grow };
    const x = lerp(near.x, P.x, turn);
    const y = lerp(near.y, P.y, turn);
    const h = lerp(near.h, P.h, turn);
    // 책이 돌아서면 책등은 좁아지고 표지가 넓어진다. 둘을 합친 너비는 화면을 넘지 않는다
    const spineW = s.w * grow * Math.cos((turn * Math.PI) / 2);
    const coverW = lerp(s.w * grow, P.w, turn) - spineW;
    if (cover > 0) {
      page();
      this.fold(r, P.x, 1 - cover, () => this.front(r, book, P, cover * 0.35));
      return;
    }
    if (coverW > 1) this.squash(r, x + spineW, coverW / P.w, y, h / P.h, () => this.front(r, book, { x: 0, y: 0, w: P.w, h: P.h }, 0.25 * (1 - turn)));
    if (spineW > 1) this.squash(r, x, spineW / s.w, y, h / s.h, () => this.spine(r, book, { x: 0, y: 0, w: s.w, h: s.h }));
  }

  /** 펼친 책: 표지 안쪽과 종이. */
  opened(r: Renderer, book: DexBookId): void {
    const { config: { theme: t } } = this.ctx;
    const { page: P } = this.ctx.layout().dex;
    r.roundRect(P.x, P.y, P.w, P.h, P.radius, bookLooks[book].cover, t.navy, 3);
    const c = this.sheetRect();
    // 아래에 겹쳐 있는 종이들
    for (let i = 2; i > 0; i--) r.roundRect(c.x, c.y + i * 1.5, c.w + i * 2, c.h, P.paperRadius, wood.line, wood.dark, 1);
    this.paper(r, c);
  }

  /** 넘어가는 종이 한 장. turned는 넘어간 정도(0~1), draw는 그 위의 내용 */
  sheet(r: Renderer, turned: number, draw: () => void): void {
    const c = this.sheetRect();
    const { x: left } = c;
    const edge = left + c.w * (1 - turned);
    // 들린 종이가 아래 쪽에 드리우는 그늘
    if (turned > 0) this.gradient(r, { x: edge, y: c.y, w: Math.min(34, left + c.w - edge), h: c.h }, 0.3 * Math.min(1, turned * 6), 0);
    this.fold(r, left, 1 - turned, () => {
      this.paper(r, c);
      draw();
      if (turned > 0) this.gradient(r, c, 0, 0.35 * turned);
    });
  }

  private sheetRect(): Rect {
    const { page: P } = this.ctx.layout().dex;
    return { x: P.x + P.edge, y: P.y + P.edge, w: P.w - P.edge * 2 - 4, h: P.h - P.edge * 2 - 3 };
  }

  private paper(r: Renderer, c: Rect): void {
    r.roundRect(c.x, c.y, c.w, c.h, this.ctx.layout().dex.page.paperRadius, wood.paper, wood.dark, 1);
    // 책이 묶인 쪽은 안으로 말려 들어간다
    this.gradient(r, { x: c.x, y: c.y, w: 16, h: c.h }, 0.22, 0);
  }

  private cell(v: number): Rect {
    const { shelf: L } = this.ctx.layout().dex;
    const h = (L.h - L.top - L.board) / dexVolumes.length;
    return { x: L.x + L.side, y: L.y + L.top + v * h, w: L.w - L.side * 2, h };
  }

  /** v번째 칸에 꽂힌 i번째 책의 책등 */
  private slot(v: number, i: number): Rect {
    const { book: b, board } = this.ctx.layout().dex.shelf;
    const c = this.cell(v);
    const n = dexVolumes[v].books.length;
    return { x: c.x + (c.w - n * b.w - (n - 1) * b.gap) / 2 + i * (b.w + b.gap), y: c.y + c.h - board / 2 - b.h, w: b.w, h: b.h };
  }

  /** 책등: 이름을 세로로 적고 아래에 모은 수 */
  private spine(r: Renderer, book: DexBookId, c: Rect): void {
    const { config: { theme: t }, text } = this.ctx;
    const { dex: { shelf: { book: b } }, type } = this.ctx.layout();
    const { cover, dark } = bookLooks[book];
    r.roundRect(c.x, c.y, c.w, c.h, b.radius, cover, t.navy, 3);
    // 둥근 책등의 빛과 그늘
    r.withAlpha(0.28, () => r.roundRect(c.x + 6, c.y + 6, 7, c.h - 12, 3.5, t.white));
    r.withAlpha(0.5, () => r.roundRect(c.x + c.w - 10, c.y + 2, 8, c.h - 4, 3, dark));
    for (const y of [b.bandY, c.h - b.bandY - b.bandH]) r.roundRect(c.x + 1.5, c.y + y, c.w - 3, b.bandH, 0, t.gold, dark, 1.5);
    const mid = c.x + c.w / 2;
    const plate = { y: c.y + b.plateY, h: c.h - b.plateY * 2 - b.countH };
    r.roundRect(c.x + b.plateX, plate.y, c.w - b.plateX * 2, plate.h, 8, wood.paper, dark, 2);
    this.spineName(r, text.dex.books[book], mid, plate.y + plate.h / 2, plate.h);
    label(r, t, this.countText(book), mid, c.y + c.h - b.plateY - b.countH + b.countY, type.body, { maxWidth: c.w - 14 });
  }

  /** 책등의 이름. 언어에 따라 글자를 쌓거나 눕힌다. room: 이름이 들어갈 길이 */
  private spineName(r: Renderer, name: string, x: number, y: number, room: number): void {
    const { config: { theme: t }, language } = this.ctx;
    const { letter, letterGap } = this.ctx.layout().dex.shelf.book;
    const style = { size: letter, color: t.navy, align: 'center', baseline: 'middle' } as const;
    if (language.current.spine === 'stack') {
      const letters = [...name];
      return letters.forEach((ch, i) => r.text(ch, x, y + (i - (letters.length - 1) / 2) * letterGap, style));
    }
    const g = r.ctx;
    g.save();
    g.translate(x, y);
    g.rotate(Math.PI / 2);
    r.text(name, 0, 0, { ...style, maxWidth: room - letter / 2 });
    g.restore();
  }

  /** 앞표지. shade는 어두운 정도 */
  private front(r: Renderer, book: DexBookId, c: Rect, shade: number): void {
    const { config: { theme: t }, text } = this.ctx;
    const { page: P } = this.ctx.layout().dex;
    const { cover, dark } = bookLooks[book];
    r.roundRect(c.x, c.y, c.w, c.h, P.radius, cover, t.navy, 3);
    r.withAlpha(0.45, () => r.roundRect(c.x + 1.5, c.y + 1.5, P.hinge, c.h - 3, P.radius, dark));
    r.roundRect(c.x + P.hinge + 14, c.y + 16, c.w - P.hinge - 30, c.h - 32, 10, cover, t.gold, 4);
    const w = c.w - P.hinge - 96;
    const x = c.x + P.hinge + 48;
    const y = c.y + c.h * 0.3;
    r.roundRect(x, y, w, P.titleH, 12, wood.paper, dark, 3);
    r.text(text.dex.books[book], x + w / 2, y + P.titleH / 2, { size: P.titleSize, color: t.navy, align: 'center', baseline: 'middle' });
    if (shade > 0) r.withAlpha(shade, () => r.roundRect(c.x, c.y, c.w, c.h, P.radius, wood.shade));
  }

  /** 왼쪽 끝(x)을 축으로 좁혀, 넘어가는 종이처럼 보이게 한다. */
  private fold(r: Renderer, x: number, wide: number, draw: () => void): void {
    if (wide <= 0.01) return;
    const g = r.ctx;
    g.save();
    g.translate(x, 0);
    g.scale(wide, 1);
    g.translate(-x, 0);
    draw();
    g.restore();
  }

  /** 원점에 그린 것을 (x, y)에 좁히거나 늘려 놓는다. */
  private squash(r: Renderer, x: number, sx: number, y: number, sy: number, draw: () => void): void {
    const g = r.ctx;
    g.save();
    g.translate(x, y);
    g.scale(sx, sy);
    draw();
    g.restore();
  }

  /** 왼쪽 세기에서 오른쪽 세기로 바뀌는 그늘 */
  private gradient(r: Renderer, c: Rect, from: number, to: number): void {
    if (c.w <= 0) return;
    const g = r.ctx;
    const fill = g.createLinearGradient(c.x, 0, c.x + c.w, 0);
    fill.addColorStop(0, `rgba(59, 42, 23, ${from})`);
    fill.addColorStop(1, `rgba(59, 42, 23, ${to})`);
    g.fillStyle = fill;
    g.fillRect(c.x, c.y, c.w, c.h);
  }
}
