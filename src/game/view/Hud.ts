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
  level: number;
  /** 다음 레벨까지 진행도 0~1 */
  xpProgress: number;
}

/** 체력, 레벨, 시간, 점수, 경험치 막대, 조절 버튼을 화면 위쪽에 그린다. */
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
    if (s.maxHp <= h.heartsMax) {
      for (let i = 0; i < s.maxHp; i++) this.heart(r, h.heartX + i * h.heartGap, h.heartY, i < s.hp);
    } else {
      this.heart(r, h.heartX, h.heartY, s.hp > 0);
      r.text(`${s.hp} / ${s.maxHp}`, h.heartX + h.heartGap * 0.8, h.heartY, { size: type.label, color: t.red, baseline: 'middle', weight: 700 });
    }
    r.text(`${this.text.lv} ${s.level}  ·  ${Math.floor(s.time)}${this.text.seconds}`, h.timeX, h.timeY, { size: type.label, color: t.pencilDark });
    r.text(String(s.score), h.scoreX, h.scoreY, { size: type.score, color: t.ink, align: 'right', weight: 700 });
    const bar = h.xpBar;
    r.roundRect(bar.x, bar.y, bar.w, bar.h, bar.h / 2, t.paperShade);
    if (s.xpProgress > 0) r.roundRect(bar.x, bar.y, Math.max(bar.h, bar.w * s.xpProgress), bar.h, bar.h / 2, t.ink);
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
