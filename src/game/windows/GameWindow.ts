import type { UiMoment } from '../../config/feedback.js';
import type { Rect, Vec2 } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { ButtonGroup } from '../../core/ui/ButtonGroup.js';
import type { IWindow, Slide } from '../../core/ui/WindowStack.js';
import type { GameContext } from '../GameContext.js';

/** 창의 공통 틀: 뒤를 어둡게 하고, 제목이 있는 종이를 톡 튀어나오게 띄운다. 내용은 이어받는 쪽이 채운다. */
export abstract class GameWindow implements IWindow {
  protected readonly buttons: ButtonGroup<UiMoment>;
  private age = 0;

  constructor(
    protected readonly ctx: GameContext,
    private readonly title: string | (() => string),
  ) {
    this.buttons = new ButtonGroup(ctx.cues);
  }

  onOpen(): void {
    this.age = 0;
  }

  onBack(): void {
    this.ctx.cues.play('close');
    this.ctx.windows.close();
  }

  update(dt: number, tap: Vec2 | null, pressing: Vec2 | null, _slide: Slide): void {
    this.age += dt;
    this.buttons.update(tap, pressing);
  }

  render(r: Renderer): void {
    const { config, layout } = this.ctx;
    const t = config.theme;
    const { window: L, type } = layout();
    const p = this.panel();
    r.withAlpha(L.dim, () => r.roundRect(0, 0, r.width, r.height, 0, t.curtain));
    const u = Math.min(1, this.age / L.popSec);
    const scale = L.popFrom + (1 - L.popFrom) * (1 - (1 - u) ** 2);
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;
    r.ctx.save();
    r.ctx.translate(cx, cy);
    r.ctx.scale(scale, scale);
    r.ctx.translate(-cx, -cy);
    r.roundRect(p.x, p.y + 6, p.w, p.h, L.radius, t.navy, t.navy, 4);
    r.roundRect(p.x, p.y, p.w, p.h, L.radius, t.white, t.navy, 4);
    r.text(typeof this.title === 'function' ? this.title() : this.title, cx, p.y + L.titleY, { size: type.score, color: t.navy, align: 'center' });
    this.content(r, p);
    this.buttons.render(r);
    r.ctx.restore();
  }

  protected abstract panel(): Rect;

  /** 버튼을 뺀 나머지 내용. */
  protected content(_r: Renderer, _panel: Rect): void {}
}
