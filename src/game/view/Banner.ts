import type { LayoutDef } from '../../config/layout.js';
import type { ThemeDef } from '../../config/types.js';
import type { Renderer } from '../../core/Renderer.js';
import { label } from './label.js';

const SHOW_SEC = 1.7;

/** 진화와 새 풍경 도착을 잠깐 크게 알리는 글자. */
export class Banner {
  private left = 0;
  private main = '';
  private sub = '';

  constructor(
    private readonly theme: ThemeDef,
    private readonly layout: () => LayoutDef,
  ) {}

  show(sub: string, main: string): void {
    this.sub = sub;
    this.main = main;
    this.left = SHOW_SEC;
  }

  update(dt: number): void {
    this.left = Math.max(0, this.left - dt);
  }

  render(r: Renderer): void {
    if (this.left <= 0) return;
    const { banner: b, type, centerX } = this.layout();
    const age = SHOW_SEC - this.left;
    const rise = Math.max(0, 1 - age * 7) ** 2 * 26;
    r.withAlpha(Math.min(1, age * 9, this.left * 4), () => {
      label(r, this.theme, this.sub, centerX, b.y + rise, type.emphasis, { color: this.theme.gold });
      label(r, this.theme, this.main, centerX, b.y + b.subGap + rise, type.score, { maxWidth: r.width - 40 });
    });
  }
}
