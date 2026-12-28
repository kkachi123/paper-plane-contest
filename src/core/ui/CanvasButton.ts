import { pointInRect, type Rect, type Vec2 } from '../math.js';
import type { Renderer } from '../Renderer.js';
import type { IButton } from './ButtonGroup.js';

export interface ButtonStyle {
  fill: string;
  stroke: string;
  textColor: string;
  fontSize: number;
  radius: number;
  /** 아래로 보이는 두께(px) */
  lift: number;
}

/** 글자 대신 넣는 그림. (x, y)는 한가운데, size는 글자 크기와 같은 기준이다. */
export type Icon = (r: Renderer, x: number, y: number, size: number, color: string) => void;

/** 버튼 얼굴. 상태에 따라 바뀌는 글자는 함수로 준다. label을 함께 주면 그림 옆에 글자를 쓴다 */
export type ButtonFace = string | (() => string) | { icon: Icon; label?: string };

/** 그림과 글자를 함께 쓸 때 그림의 자리(글자 크기 배수) */
const BESIDE = { size: 1.15, gap: 0.55 };

/** 캔버스 위에 그리는 버튼. 탭 위치로 눌림을 판정한다. 화면 크기가 바뀌므로 자리는 매번 물어본다. */
export class CanvasButton implements IButton {
  constructor(
    private readonly rect: () => Rect,
    private readonly face: ButtonFace,
    private readonly style: ButtonStyle | (() => ButtonStyle),
  ) {}

  hit(p: Vec2 | null): boolean {
    return p !== null && pointInRect(p, this.rect());
  }

  render(r: Renderer, pressed = false): void {
    const { x, y, w, h } = this.rect();
    const s = typeof this.style === 'function' ? this.style() : this.style;
    const top = pressed ? y + s.lift : y;
    r.roundRect(x, y + s.lift, w, h, s.radius, s.stroke, s.stroke, 3);
    r.roundRect(x, top, w, h, s.radius, s.fill, s.stroke, 3);
    const { face } = this;
    if (typeof face === 'object' && face.label) {
      const icon = s.fontSize * BESIDE.size;
      const gap = s.fontSize * BESIDE.gap;
      const left = x + (w - icon - gap - r.measure(face.label, s.fontSize)) / 2;
      face.icon(r, left + icon / 2, top + h / 2, icon, s.textColor);
      r.text(face.label, left + icon + gap, top + h / 2 + 1, { size: s.fontSize, color: s.textColor, baseline: 'middle' });
    } else if (typeof face === 'object') face.icon(r, x + w / 2, top + h / 2, s.fontSize, s.textColor);
    else r.text(typeof face === 'function' ? face() : face, x + w / 2, top + h / 2 + 1, { size: s.fontSize, color: s.textColor, align: 'center', baseline: 'middle', maxWidth: w - 12 });
  }
}
