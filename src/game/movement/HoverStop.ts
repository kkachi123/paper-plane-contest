import { param, type IMovePattern, type Movable } from './IMovePattern.js';

/** 정해진 높이까지 내려와 잠시 머물며 살짝 흔들리고, 시간이 지나면 다시 내려간다. */
export class HoverStop implements IMovePattern {
  private baseX: number | null = null;
  private stayed = 0;
  private readonly stopY: number;
  private readonly staySec: number;
  private readonly sway: number;
  private readonly swayFrequency: number;

  constructor(params: Record<string, number>) {
    this.stopY = param(params, 'stopY');
    this.staySec = param(params, 'staySec');
    this.sway = param(params, 'sway');
    this.swayFrequency = param(params, 'swayFrequency');
  }

  update(m: Movable, dt: number): void {
    this.baseX ??= m.x;
    const hovering = m.y >= this.stopY && this.stayed < this.staySec;
    if (hovering) {
      this.stayed += dt;
      m.x = this.baseX + Math.sin(this.stayed * this.swayFrequency * Math.PI * 2) * this.sway;
    } else {
      m.y += m.speed * dt;
    }
  }
}
