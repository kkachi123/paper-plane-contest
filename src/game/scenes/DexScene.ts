import { closet as closetItems } from '../../config/closet.js';
import { dexLines, dexTabs, type DexTabId } from '../../config/dex.js';
import type { UiMoment } from '../../config/feedback.js';
import type { IScene } from '../../core/IScene.js';
import { pointInRect, type Rect, type Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import { Pager } from '../../core/ui/Pager.js';
import type { DexEntry, DexRow } from '../dex/dexPages.js';
import type { GameContext } from '../GameContext.js';
import { Scenery } from '../scenery/Scenery.js';
import { emptyFrame } from '../stage/StageFrame.js';
import { DexView, type DexReward } from '../view/DexView.js';
import { label } from '../view/label.js';
import { pageDots } from '../view/pageDots.js';
import { SceneKeys } from './SceneKeys.js';

/** 도감 화면. 탭마다 묶음을 한 줄씩 늘어놓고, 넘치면 옆으로 밀어 넘긴다. */
export class DexScene implements IScene {
  private readonly scenery = new Scenery();
  private readonly buttons: ButtonGroup<UiMoment>;
  private readonly view: DexView;
  private readonly pager: Pager;
  /** 도감을 채우면 받는 코디. 적게 모아도 받는 것부터 */
  private readonly rewards: readonly DexReward[];
  private tab: DexTabId = 'monster';
  private rows: readonly DexRow[] = [];
  private picked!: DexEntry;
  private time = 0;

  constructor(private readonly ctx: GameContext) {
    const { layout, text, scenes, closet } = ctx;
    this.view = new DexView(ctx);
    this.pager = new Pager(layout().closet.pager);
    this.rewards = closetItems
      .map((item) => ({ name: item.name, now: closet.progress(item) }))
      .flatMap(({ name, now }) => (now?.unit === 'entries' ? [{ name, goal: now.goal }] : []))
      .sort((a, b) => a.goal - b.goal);
    this.buttons = new ButtonGroup(ctx.cues).add(new CanvasButton(() => layout().dex.toTitle, text.toTitle, layout().secondaryButton), 'tap', () => scenes.change(SceneKeys.title));
    dexTabs.forEach((tab, i) => this.buttons.add(new CanvasButton(() => this.tabRect(i), this.view.tabText(tab), () => (this.tab === tab ? layout().closet.tabOn : layout().closet.tabOff)), 'tap', () => this.open(tab)));
  }

  enter(): void {
    this.ctx.music.play(this.ctx.config.music.home);
    this.ctx.input.consumeTap();
    this.ctx.input.consumeDragDelta();
    this.open(dexTabs[0]);
  }

  exit(): void {}

  update(dt: number): void {
    this.time += dt;
    const { input, cues } = this.ctx;
    if (this.pager.update(dt, input.consumeDragDelta().x, input.touching)) cues.play('step');
    const tap = input.consumeTap();
    if (!this.buttons.update(tap, input.pressing) && tap) this.pick(tap);
  }

  private open(tab: DexTabId): void {
    this.tab = tab;
    const columns = this.ctx.layout().dex.columns[tab];
    // 한 줄에 다 들어가지 않는 묶음은 이름 없이 다음 줄로 이어진다
    this.rows = this.ctx.dex.pages[tab].flatMap(({ title, entries }) => Array.from({ length: Math.ceil(entries.length / columns) }, (_, i) => ({ title: i === 0 ? title : '', entries: entries.slice(i * columns, (i + 1) * columns) })));
    this.picked = this.rows[0].entries[0];
    this.pager.open(Math.ceil(this.rows.length / this.ctx.layout().dex.row.perPage), 0);
  }

  private pick(tap: Vec2): void {
    this.eachTile((entry, at) => {
      if (!pointInRect(tap, at)) return;
      this.picked = entry;
      this.ctx.cues.play('tap');
    });
  }

  private tabRect(i: number): Rect {
    const { tab: t } = this.ctx.layout().dex;
    return { x: t.x + i * (t.w + t.gap), y: t.y, w: t.w, h: t.h };
  }

  /** 지금 보이는 줄마다 왼쪽 위의 자리를 알려 준다. */
  private eachRow(show: (row: DexRow, x: number, y: number) => void): void {
    const { row: L } = this.ctx.layout().dex;
    this.rows.forEach((row, i) => {
      const slide = this.pager.place(Math.floor(i / L.perPage));
      if (slide !== null) show(row, slide + L.x, L.y + (i % L.perPage) * L.h);
    });
  }

  private eachTile(show: (entry: DexEntry, at: Rect) => void): void {
    const { row: L, tile, columns, few } = this.ctx.layout().dex;
    this.eachRow(({ entries }, x, y) => {
      const n = entries.length <= few ? few : columns[this.tab];
      const w = (L.w - tile.gap * (n - 1)) / n;
      entries.forEach((entry, i) => show(entry, { x: x + i * (w + tile.gap), y: y + L.tileY, w, h: tile.h }));
    });
  }

  render(r: Renderer): void {
    const { config: { theme: t }, text, layout, stage } = this.ctx;
    const { dex: L, type, centerX } = layout();
    stage.render({ ...emptyFrame(this.scenery), time: this.time, dim: t.resultDim });
    label(r, t, text.dex.title, centerX, L.titleY, type.distance, { color: t.gold });
    this.view.header(r, this.rewards);
    this.eachRow((row, x, y) => this.view.rowTitle(r, row.title, x, y + L.row.titleY));
    this.eachTile((entry, at) => this.view.tile(r, at, entry, entry === this.picked));
    pageDots(r, t, this.pager.pages, this.pager.page, { ...layout().closet.dots, x: centerX, y: L.dotsY });
    this.view.info(r, this.picked, dexLines[this.picked.key]);
    this.buttons.render(r);
  }
}
