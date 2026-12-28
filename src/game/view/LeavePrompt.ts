import type { Renderer } from '../../core/Renderer.js';
import type { GameContext } from '../GameContext.js';

/** 뒤로 가기를 처음 누르면 물어보고, 그 말이 떠 있는 동안 다시 누르면 게임을 끄게 둔다. */
export class LeavePrompt {
  private left = 0;

  constructor(private readonly ctx: GameContext) {}

  get isOpen(): boolean {
    return this.left > 0;
  }

  /** 게임을 꺼도 되면 false */
  press(): boolean {
    if (this.isOpen) return false;
    this.left = this.ctx.layout().title.leave.sec;
    this.ctx.cues.play('warn');
    return true;
  }

  update(dt: number): void {
    this.left = Math.max(0, this.left - dt);
  }

  clear(): void {
    this.left = 0;
  }

  render(r: Renderer): void {
    if (!this.isOpen) return;
    const { config: { theme: t }, text } = this.ctx;
    const { title: { leave: L }, type, centerX: cx } = this.ctx.layout();
    const w = r.measure(text.leave, type.body) + L.padX * 2;
    r.roundRect(cx - w / 2, L.y, w, L.h, L.h / 2, t.navy);
    r.text(text.leave, cx, L.y + L.textY, { size: type.body, color: t.white, align: 'center' });
  }
}
