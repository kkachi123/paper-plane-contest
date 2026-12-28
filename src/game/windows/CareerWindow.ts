import type { Rect } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { CanvasButton } from '../../core/ui/CanvasButton.js';
import type { GameContext } from '../GameContext.js';
import type { CareerData } from '../records/Career.js';
import { enemySprite } from '../stage/enemySprites.js';
import { stamp } from '../stage/sprites.js';
import { GameWindow } from './GameWindow.js';

const num = (n: number): string => n.toLocaleString('ko-KR');

/** 내 기록 창: 최고 거리와 쓰러뜨린 보스. 아직 못 만난 보스는 그림자로만 보인다. */
export class CareerWindow extends GameWindow {
  private data!: CareerData;

  constructor(
    ctx: GameContext,
    /** 나오는 순서대로 */
    private readonly bosses: readonly string[],
  ) {
    super(ctx, ctx.text.career.title);
    const { layout, text } = ctx;
    const place = (): Rect => {
      const { panel: p, close } = layout().career;
      return { x: p.x + (p.w - close.w) / 2, y: p.y + p.h - close.bottom, w: close.w, h: close.h };
    };
    this.buttons.add(new CanvasButton(place, text.close, layout().secondaryButton), 'close', () => ctx.windows.close());
  }

  override onOpen(): void {
    super.onOpen();
    this.data = this.ctx.career.data;
  }

  protected panel(): Rect {
    return this.ctx.layout().career.panel;
  }

  protected override content(r: Renderer, p: Rect): void {
    const { config, layout, text, best } = this.ctx;
    const t = config.theme;
    const { career: L, type } = layout();
    const words = text.career;
    const rows = [
      [words.best, `${num(best.value)}${text.meter}`],
      [words.runs, words.throws.replace('{n}', num(this.data.runs))],
      [words.total, `${num(this.data.meters)}${text.meter}`],
    ];
    rows.forEach(([name, value], i) => {
      const y = p.y + L.row.y + i * L.row.gap;
      r.text(name, p.x + L.row.padX, y, { size: type.body, color: t.muted });
      r.text(value, p.x + p.w - L.row.padX, y, { size: type.emphasis, color: i === 0 ? t.coral : t.navy, align: 'right' });
    });
    const met = this.bosses.filter((id) => this.data.bosses[id]).length;
    r.text(`${words.bosses} ${met}/${this.bosses.length}`, p.x + p.w / 2, p.y + L.bossTitleY, { size: type.body, color: t.navy, align: 'center' });
    this.bosses.forEach((id, i) => this.portrait(r, p, id, i));
  }

  private portrait(r: Renderer, p: Rect, id: string, i: number): void {
    const { config, layout, text } = this.ctx;
    const t = config.theme;
    const { career, type } = layout();
    const L = career.boss;
    const def = config.enemies[id];
    const times = this.data.bosses[id] ?? 0;
    const x = p.x + p.w / 2 + ((i % L.columns) - (L.columns - 1) / 2) * L.cellW;
    const y = p.y + L.y + Math.floor(i / L.columns) * L.cellH;
    stamp(r.ctx, enemySprite(def.shape, L.size, 0, 'boss', times ? null : t.empty), x, y);
    r.text(times ? def.name : text.career.unknown, x, y + L.nameY, { size: type.small, color: times ? t.navy : t.muted, align: 'center', maxWidth: L.cellW - 6 });
    if (times) r.text(text.career.beaten.replace('{n}', String(times)), x, y + L.timesY, { size: type.small, color: t.coral, align: 'center' });
  }
}
