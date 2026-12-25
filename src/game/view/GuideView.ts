import type { LayoutDef } from '../../config/layout.js';
import type { TextDef } from '../../config/text.js';
import type { ThemeDef } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { label } from './label.js';

/** 이만큼(px) 끌면 알아들은 것으로 보고 안내를 거둔다 */
const LEARNED = 90;
/** 그래도 이 시간(초)이 지나면 거둔다 */
const GIVE_UP_SEC = 9;

/** 첫 판에서 비행기를 던질 때 나오는 조작 안내: 좌우로 끄는 손가락과 한 줄 설명. */
export class GuideView {
  private left = 0;
  private alpha = 0;
  private time = 0;

  constructor(
    private readonly theme: ThemeDef,
    private readonly text: TextDef,
    private readonly layout: () => LayoutDef,
  ) {}

  start(needed: boolean): void {
    this.left = needed ? LEARNED : 0;
    this.alpha = 0;
    this.time = 0;
  }

  /** 비행기를 움직인 만큼 배운 것으로 친다. */
  moved({ x, y }: Vec2): void {
    this.left -= Math.hypot(x, y);
  }

  update(dt: number): void {
    this.time += dt;
    this.alpha = Math.max(0, Math.min(1, this.alpha + (this.left > 0 && this.time < GIVE_UP_SEC ? dt : -dt) * 4));
  }

  render(r: Renderer): void {
    if (this.alpha <= 0) return;
    const { guide: L, type } = this.layout();
    const swing = Math.sin(this.time * 3) * L.reach;
    r.withAlpha(this.alpha, () => {
      label(r, this.theme, this.text.guide, L.x, L.y, type.emphasis);
      r.roundRect(L.x - L.reach, L.handY - 3, L.reach * 2, 6, 3, this.theme.white, this.theme.navy, 2);
      this.hand(r, L.x + swing, L.handY, L.size);
    });
  }

  /** 검지를 편 손. (x, y)는 손가락 끝. */
  private hand(r: Renderer, x: number, y: number, size: number): void {
    const { ctx: g } = r;
    const { white, navy, coral } = this.theme;
    r.circle(x, y, size * 0.36, null, coral, 3.5);
    g.save();
    g.translate(x, y);
    g.rotate(-0.18);
    g.scale(size / 34, size / 34);
    g.beginPath();
    g.roundRect(-5.5, -4, 11, 34, 5.5);
    g.roundRect(-9, 18, 28, 24, 9);
    g.roundRect(-16, 20, 12, 17, 6);
    g.strokeStyle = navy;
    g.lineWidth = 5;
    g.stroke();
    g.fillStyle = white;
    g.fill();
    g.strokeStyle = navy;
    g.lineWidth = 1.8;
    g.beginPath();
    for (const k of [7, 13]) {
      g.moveTo(k, 20);
      g.lineTo(k, 27);
    }
    g.stroke();
    g.restore();
  }
}
