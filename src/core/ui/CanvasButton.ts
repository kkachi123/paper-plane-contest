import { pointInRect, type Rect, type Vec2 } from '../math.js';
import type { Renderer } from '../Renderer.js';

export interface ButtonStyle {
  fill: string;
  stroke: string;
  textColor: string;
  fontSize: number;
  radius: number;
}

/** 캔버스 위에 그리는 버튼. 탭 위치로 눌림을 판정한다. */
export class CanvasButton {
  constructor(
    readonly rect: Rect,
    private readonly label: string,
    private readonly style: ButtonStyle,
  ) {}

  hit(p: Vec2 | null): boolean {
    return p !== null && pointInRect(p, this.rect);
  }

  render(r: Renderer): void {
    const { x, y, w, h } = this.rect;
    const s = this.style;
    r.roundRect(x, y, w, h, s.radius, s.fill, s.stroke, 2.5);
    r.text(this.label, x + w / 2, y + h / 2 + 1, { size: s.fontSize, color: s.textColor, align: 'center', baseline: 'middle', weight: 700 });
  }
}
