import { pointInRect, type Rect, type Vec2 } from '../../core/math.js';
import type { IInput } from '../../core/input/IInput.js';
import { Pager, type PagerDef } from '../../core/ui/Pager.js';

/** 칸의 크기와, 한 쪽에 놓는 줄과 칸 수 */
export interface GridDef extends Rect {
  gap: number;
  columns: number;
  rows: number;
}

/** 같은 크기의 칸을 늘어놓고, 넘치면 옆으로 넘긴다. 칸의 자리만 정하고 무엇이 놓이는지는 모른다. */
export class PickGrid {
  private readonly pager: Pager;
  private count = 0;

  constructor(
    private readonly def: () => GridDef,
    pager: PagerDef,
  ) {
    this.pager = new Pager(pager);
  }

  get pages(): number {
    return this.pager.pages;
  }

  get page(): number {
    return this.pager.page;
  }

  /** count칸을 늘어놓고 at번째가 있는 쪽을 펼친다. */
  open(count: number, at: number): void {
    this.count = count;
    this.pager.open(Math.ceil(count / this.perPage), Math.floor(at / this.perPage));
  }

  /** 옆으로 넘어갔으면 true. */
  update(dt: number, input: IInput): boolean {
    return this.pager.update(dt, input.consumeDragDelta().x, input.touching);
  }

  /** i번째 칸의 자리. 다른 쪽에 있어 보이지 않으면 null */
  rect(i: number): Rect | null {
    const { x, y, w, h, gap, columns } = this.def();
    const left = this.pager.place(Math.floor(i / this.perPage));
    if (left === null) return null;
    const k = i % this.perPage;
    return { x: left + x + (k % columns) * (w + gap), y: y + Math.floor(k / columns) * (h + gap), w, h };
  }

  /** 누른 자리의 칸. 칸 밖이면 -1 */
  at(p: Vec2): number {
    for (let i = 0; i < this.count; i++) {
      const box = this.rect(i);
      if (box && pointInRect(p, box)) return i;
    }
    return -1;
  }

  private get perPage(): number {
    const { columns, rows } = this.def();
    return columns * rows;
  }
}
