import { bookShow } from '../../config/bookshelf.js';
import { closet as closetItems } from '../../config/closet.js';
import { dexBooks, dexLines, type DexBookId } from '../../config/dex.js';
import type { UiMoment } from '../../config/feedback.js';
import type { IScene } from '../../core/IScene.js';
import { pointInRect, type Rect, type Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { Pager } from '../../core/ui/Pager.js';
import { BookShow } from '../dex/BookShow.js';
import type { DexEntry, DexRow } from '../dex/dexPages.js';
import type { GameContext } from '../GameContext.js';
import { Scenery } from '../scenery/Scenery.js';
import { emptyFrame } from '../stage/StageFrame.js';
import { BookshelfView } from '../view/BookshelfView.js';
import { DexView, type DexReward } from '../view/DexView.js';
import { label } from '../view/label.js';
import { pageDots } from '../view/pageDots.js';
import { SceneKeys } from './SceneKeys.js';

/** 도감 화면. 책장에서 책을 골라 꺼내 읽고, 다 보면 다시 꽂는다. 책 안에는 묶음을 한 줄씩 늘어놓고, 넘치면 종이를 넘긴다. */
export class DexScene implements IScene {
  private readonly scenery = new Scenery();
  /** 책장 앞에 있을 때와 책을 읽을 때의 버튼 */
  private readonly atShelf: ButtonGroup<UiMoment>;
  private readonly inBook: ButtonGroup<UiMoment>;
  private readonly view: DexView;
  private readonly shelf: BookshelfView;
  private readonly show = new BookShow(bookShow);
  private readonly pager: Pager;
  /** 도감을 채우면 받는 코디. 적게 모아도 받는 것부터 */
  private readonly rewards: readonly DexReward[];
  private book: DexBookId = dexBooks[0];
  private rows: readonly DexRow[] = [];
  private picked!: DexEntry;
  private time = 0;

  constructor(private readonly ctx: GameContext) {
    const { layout, text, scenes, closet, cues } = ctx;
    this.view = new DexView(ctx);
    this.shelf = new BookshelfView(ctx, (book) => this.countText(book));
    this.pager = new Pager(layout().closet.pager);
    this.rewards = closetItems
      .map((item) => ({ name: item.name, now: closet.progress(item) }))
      .flatMap(({ name, now }) => (now?.unit === 'share' ? [{ name, goal: now.goal }] : []))
      .sort((a, b) => a.goal - b.goal);
    const button = (name: string): CanvasButton => new CanvasButton(() => layout().dex.toTitle, name, layout().secondaryButton);
    this.atShelf = new ButtonGroup(cues).add(button(text.toTitle), 'tap', () => scenes.change(SceneKeys.title));
    this.inBook = new ButtonGroup(cues).add(button(text.dex.toShelf), 'bookIn', () => this.show.close());
  }

  enter(): void {
    this.ctx.music.play(this.ctx.config.music.home);
    this.ctx.input.consumeTap();
    this.ctx.input.consumeDragDelta();
    this.show.reset();
  }

  exit(): void {}

  /** 읽던 책은 꽂고, 움직이는 중이면 건너뛴다. 책장 앞이면 처음 화면에 맡긴다. */
  onBack(): boolean {
    if (this.show.isAway) return false;
    if (this.show.moving) this.show.skip();
    else {
      this.ctx.cues.play('bookIn');
      this.show.close();
    }
    return true;
  }

  update(dt: number): void {
    this.time += dt;
    const { input, cues } = this.ctx;
    const { show } = this;
    const drag = input.consumeDragDelta().x;
    const tap = input.consumeTap();
    // 꺼내고 꽂는 동안에 누르면 건너뛴다
    if (show.moving) {
      if (tap) show.skip();
      else show.update(dt);
      return;
    }
    if (show.isOpen) {
      if (this.pager.update(dt, drag, input.touching)) cues.play('pageTurn');
      if (!this.inBook.update(tap, input.pressing) && tap) this.pick(tap);
      return;
    }
    if (this.atShelf.update(tap, input.pressing) || !tap) return;
    const book = this.shelf.bookAt(tap);
    if (!book) return;
    this.open(book);
    show.open();
    cues.play('bookOut');
  }

  private open(book: DexBookId): void {
    this.book = book;
    const columns = this.ctx.layout().dex.columns[book];
    // 한 줄에 다 들어가지 않는 묶음은 이름 없이 다음 줄로 이어진다
    this.rows = this.ctx.dex.pages[book].flatMap(({ title, entries }) => Array.from({ length: Math.ceil(entries.length / columns) }, (_, i) => ({ title: i === 0 ? title : '', entries: entries.slice(i * columns, (i + 1) * columns) })));
    this.picked = this.rows[0].entries[0];
    this.pager.open(Math.ceil(this.rows.length / this.ctx.layout().dex.row.perPage), 0);
  }

  private pick(tap: Vec2): void {
    this.eachTile(this.pager.page, (entry, at) => {
      if (!pointInRect(tap, at)) return;
      this.picked = entry;
      this.ctx.cues.play('tap');
    });
  }

  private countText(book: DexBookId): string {
    const { dex } = this.ctx;
    const all = dex.pages[book].flatMap((row) => row.entries);
    return `${all.filter((e) => dex.has(e.key)).length}/${all.length}`;
  }

  /** 그 쪽의 줄마다 왼쪽 위의 자리를 알려 준다. */
  private eachRow(page: number, show: (row: DexRow, y: number) => void): void {
    const { row: L } = this.ctx.layout().dex;
    this.rows.slice(page * L.perPage, (page + 1) * L.perPage).forEach((row, i) => show(row, L.y + i * L.h));
  }

  private eachTile(page: number, show: (entry: DexEntry, at: Rect) => void): void {
    const { row: L, tile, columns, few } = this.ctx.layout().dex;
    this.eachRow(page, ({ entries }, y) => {
      const n = entries.length <= few ? few : columns[this.book];
      const w = (L.w - tile.gap * (n - 1)) / n;
      entries.forEach((entry, i) => show(entry, { x: L.x + i * (w + tile.gap), y: y + L.tileY, w, h: tile.h }));
    });
  }

  render(r: Renderer): void {
    const { config: { theme: t }, text, layout, stage } = this.ctx;
    const { show } = this;
    stage.render({ ...emptyFrame(this.scenery), time: this.time, dim: t.resultDim });
    if (!show.isOpen) {
      const { dex: L, type, centerX } = layout();
      label(r, t, text.dex.title, centerX, L.titleY, type.distance, { color: t.gold });
      this.view.header(r, this.rewards);
      this.shelf.shelf(r, show.isAway ? null : this.book);
      if (show.isAway) this.atShelf.render(r);
      else this.shelf.moving(r, this.book, show, () => this.pages(r));
      return;
    }
    this.pages(r);
    this.inBook.render(r);
  }

  /** 펼친 책. 넘기는 중이면 다음 쪽 위로 지금 쪽이 넘어간다. */
  private pages(r: Renderer): void {
    const { config: { theme: t }, text, layout } = this.ctx;
    const { dex: L, closet, centerX } = layout();
    this.shelf.opened(r, this.book);
    const at = Math.max(0, this.pager.position);
    const page = Math.floor(at + 1e-3);
    const turned = Math.max(0, at - page);
    if (turned > 0) this.tiles(r, page + 1);
    this.shelf.sheet(r, turned, () => this.tiles(r, page));
    // 책 이름과 설명은 어느 쪽에서나 같아서 종이와 함께 넘어가지 않는다
    this.view.bookHead(r, text.dex.books[this.book], this.countText(this.book));
    pageDots(r, t, this.pager.pages, this.pager.page, { ...closet.dots, x: centerX, y: L.dotsY });
    this.view.info(r, this.picked, dexLines[this.picked.key]);
  }

  private tiles(r: Renderer, page: number): void {
    const { row: L } = this.ctx.layout().dex;
    this.eachRow(page, (row, y) => this.view.rowTitle(r, row.title, L.x, y + L.titleY));
    this.eachTile(page, (entry, at) => this.view.tile(r, at, entry, entry === this.picked));
  }
}
