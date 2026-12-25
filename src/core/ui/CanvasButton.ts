import { pointInRect, type Rect, type Vec2 } from '../math.js';
import type { Renderer } from '../Renderer.js';

export interface ButtonStyle {
  fill: string;
  stroke: string;
  textColor: string;
  fontSize: number;
  radius: number;
  /** 아래로 보이는 두께(px) */
  lift: number;
}

/** 캔버스 위에 그리는 버튼. 탭 위치로 눌림을 판정한다. 화면 크기가 바뀌므로 자리는 매번 물어본다. */
export class CanvasButton {
  constructor(
    private readonly rect: () => Rect,
    private readonly label: string,
    private readonly style: ButtonStyle,
  ) {}

  hit(p: Vec2 | null): boolean {
    return p !== null && pointInRect(p, this.rect());
  }

  render(r: Renderer): void {
    const { x, y, w, h } = this.rect();
    const s = this.style;
    r.roundRect(x, y + s.lift, w, h, s.radius, s.stroke, s.stroke, 3);
    r.roundRect(x, y, w, h, s.radius, s.fill, s.stroke, 3);
    r.text(this.label, x + w / 2, y + h / 2 + 1, { size: s.fontSize, color: s.textColor, align: 'center', baseline: 'middle' });
  }
}
