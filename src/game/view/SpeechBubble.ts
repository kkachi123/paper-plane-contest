import type { LayoutDef } from '../../config/layout.js';
import type { ThemeDef } from '../../config/types.js';
import type { Renderer } from '../../core/Renderer.js';

/** 캐릭터 오른쪽에 붙는 말풍선. (x, y)는 꼬리 끝. */
export class SpeechBubble {
  constructor(
    private readonly theme: ThemeDef,
    private readonly layout: () => LayoutDef,
  ) {}

  render(r: Renderer, line: string, x: number, y: number, tone: 'calm' | 'loud'): void {
    const t = this.theme;
    const { cheer, type } = this.layout();
    const b = cheer.bubble;
    const size = tone === 'loud' ? type.body : type.label;
    const w = r.measure(line, size) + b.padX * 2;
    const left = x + b.tail;
    const c = r.ctx;
    c.lineJoin = 'round';
    r.roundRect(left, y - b.h / 2, w, b.h, b.radius, t.white, t.navy, 3);
    c.beginPath();
    c.moveTo(left + 2, y - 5);
    c.lineTo(x, y + 4);
    c.lineTo(left + 2, y + 7);
    c.fillStyle = t.white;
    c.fill();
    c.strokeStyle = t.navy;
    c.lineWidth = 3;
    c.stroke();
    r.text(line, left + b.padX, y + 1, { size, color: tone === 'loud' ? t.coral : t.navy, baseline: 'middle' });
  }
}
