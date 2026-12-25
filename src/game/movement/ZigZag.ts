import { param, type IMovePattern, type Movable } from './IMovePattern.js';

/** 좌우로 흔들리며 내려온다. */
export class ZigZag implements IMovePattern {
  private baseX: number | null = null;
  private readonly amplitude: number;
  private readonly frequency: number;

  constructor(params: Record<string, number>) {
    this.amplitude = param(params, 'amplitude');
    this.frequency = param(params, 'frequency');
  }

  update(m: Movable, dt: number): void {
    this.baseX ??= m.x;
    m.y += m.speed * dt;
    m.x = this.baseX + Math.sin(m.age * this.frequency) * this.amplitude;
  }
}
