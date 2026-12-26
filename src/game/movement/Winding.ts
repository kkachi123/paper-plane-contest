import { param, type IMovePattern, type Movable } from './IMovePattern.js';

/** 높이에 따라 굽은 길을 내려온다. 같은 자리에서 줄지어 출발하면 뱀처럼 앞선 적의 길을 그대로 따라간다. */
export class Winding implements IMovePattern {
  private baseX: number | null = null;
  private readonly sway: number;
  private readonly wave: number;

  constructor(params: Record<string, number>) {
    this.sway = param(params, 'sway');
    this.wave = param(params, 'wave');
  }

  update(m: Movable, dt: number): void {
    this.baseX ??= m.x;
    m.y += m.speed * dt;
    m.x = this.baseX + Math.sin((m.y / this.wave) * Math.PI * 2) * this.sway;
  }
}
