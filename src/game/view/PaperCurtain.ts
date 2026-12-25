import { curtainLook as c } from '../../config/transition.js';
import type { ThemeDef } from '../../config/types.js';
import type { Renderer } from '../../core/Renderer.js';
import type { ICurtain } from '../../core/SceneManager.js';

/** 화면 전환: 공책 한 장이 왼쪽에서 들어와 화면을 덮고 오른쪽으로 빠져나간다. */
export class PaperCurtain implements ICurtain {
  constructor(private readonly theme: ThemeDef) {}

  render(r: Renderer, u: number): void {
    const { ctx: g, width: w, height: h } = r;
    const lean = h * c.slant;
    const wide = w + lean + c.fold * 2;
    const ease = u < 1 ? (1 - u) ** 2 : -((u - 1) ** 2);
    /** 종이 왼쪽 아래 모서리 */
    const x = -lean - c.fold - ease * (wide + lean);
    const quad = (from: number, to: number, fill: string): void => {
      g.beginPath();
      g.moveTo(from, h + 4);
      g.lineTo(from + lean, -4);
      g.lineTo(to + lean, -4);
      g.lineTo(to, h + 4);
      g.closePath();
      g.fillStyle = fill;
      g.fill();
    };
    g.save();
    quad(x, x + wide, this.theme.white);
    g.clip();
    g.strokeStyle = c.line;
    g.lineWidth = 2;
    g.beginPath();
    for (let y = c.lineGap; y < h; y += c.lineGap) {
      g.moveTo(x, y);
      g.lineTo(x + wide + lean, y);
    }
    g.stroke();
    quad(x, x + c.fold, c.foldColor);
    quad(x + wide - c.fold, x + wide, c.foldColor);
    quad(x + c.fold * 2.4, x + c.fold * 2.4 + 3, c.margin);
    g.restore();
    g.strokeStyle = this.theme.navy;
    g.lineWidth = 4;
    g.beginPath();
    for (const at of [x, x + wide]) {
      g.moveTo(at, h + 4);
      g.lineTo(at + lean, -4);
    }
    g.stroke();
  }
}
