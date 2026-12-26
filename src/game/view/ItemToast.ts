import type { LayoutDef } from '../../config/layout.js';
import type { ThemeDef } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { label } from './label.js';

/** 아이템을 잡은 순간 비행기 위로 떠오르는 이름. */
export class ItemToast {
  private name = '';
  private left = 0;

  constructor(
    private readonly theme: ThemeDef,
    private readonly layout: () => LayoutDef,
  ) {}

  show(name: string): void {
    this.name = name;
    this.left = this.layout().itemToast.sec;
  }

  update(dt: number): void {
    this.left = Math.max(0, this.left - dt);
  }

  render(r: Renderer, { x, y }: Vec2): void {
    if (this.left <= 0) return;
    const { itemToast: L, type } = this.layout();
    const age = L.sec - this.left;
    const half = r.measure(this.name, type.emphasis) / 2 + L.edge;
    r.withAlpha(Math.min(1, age * 10, this.left * 4), () => {
      label(r, this.theme, this.name, Math.max(half, Math.min(r.width - half, x)), y - L.up - Math.min(1, age * 5) * L.rise, type.emphasis, { color: this.theme.gold });
    });
  }
}
