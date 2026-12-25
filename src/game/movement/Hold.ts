import { param, type IMovePattern, type Movable, type MoveContext } from './IMovePattern.js';

/**
 * 정해진 높이까지 내려와 그 자리에서 좌우로 흔들리며 버틴다.
 * 아래로 지나가지 않으므로 쓰러뜨려야만 사라진다.
 */
export class Hold implements IMovePattern {
  protected baseX: number | null = null;
  protected held = 0;
  protected readonly stopY: number;
  private readonly sway: number;
  private readonly swayFrequency: number;

  constructor(params: Record<string, number>) {
    this.stopY = param(params, 'stopY');
    this.sway = param(params, 'sway');
    this.swayFrequency = param(params, 'swayFrequency');
  }

  update(m: Movable, dt: number, _ctx?: MoveContext): void {
    this.baseX ??= m.x;
    if (m.y < this.stopY) {
      m.y = Math.min(this.stopY, m.y + m.speed * dt);
      return;
    }
    this.held += dt;
    m.x = this.swayX();
  }

  protected swayX(): number {
    return (this.baseX ?? 0) + Math.sin(this.held * this.swayFrequency * Math.PI * 2) * this.sway;
  }
}
