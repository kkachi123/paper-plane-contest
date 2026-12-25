import type { Renderer } from '../../core/Renderer.js';
import type { CanvasButton } from '../../core/ui/CanvasButton.js';
import type { LayoutDef } from '../../config/layout.js';
import type { ThemeDef } from '../../config/types.js';
import type { TextDef } from '../../config/text.js';

export interface HudState {
  hp: number;
  maxHp: number;
  time: number;
  score: number;
}

/** 체력, 시간, 점수, 조절 버튼을 화면 위쪽에 그린다. */
export class Hud {
  constructor(
    private readonly theme: ThemeDef,
    private readonly text: TextDef,
    private readonly layout: LayoutDef,
    private readonly pauseButton: CanvasButton,
  ) {}

  render(r: Renderer, s: HudState): void {
    const t = this.theme;
    const h = this.layout.hud;
    const type = this.layout.type;
    r.fillRect(0, 0, r.width, h.bandH, t.overlay);
    for (let i = 0; i < s.maxHp; i++) this.heart(r, h.heartX + i * h.heartGap, h.heartY, i < s.hp);
    r.text(`${Math.floor(s.time)}${this.text.seconds}`, h.timeX, h.timeY, { size: type.label, color: t.pencilDark });
    r.text(String(s.score), h.scoreX, h.scoreY, { size: type.score, color: t.ink, align: 'right', weight: 700 });
    this.pauseButton.render(r);
  }

  private heart(r: Renderer, x: number, y: number, full: boolean): void {
    const s = this.layout.hud.heartSize;
    const t = this.theme;
    const c = r.ctx;
    c.beginPath();
    c.moveTo(x, y + s * 0.9);
    c.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.6, y - s * 1.3, x, y - s * 0.4);
    c.bezierCurveTo(x + s * 0.6, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9);
    c.fillStyle = full ? t.red : 'transparent';
    c.fill();
    c.strokeStyle = t.red;
    c.lineWidth = 2;
    c.stroke();
  }
}
