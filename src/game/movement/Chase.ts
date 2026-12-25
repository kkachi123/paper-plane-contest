import { clamp } from '../../core/math.js';
import { param, type IMovePattern, type Movable, type MoveContext } from './IMovePattern.js';

/** 내려오면서 기체 쪽으로 천천히 옆걸음친다. */
export class Chase implements IMovePattern {
  private readonly sideSpeed: number;

  constructor(params: Record<string, number>) {
    this.sideSpeed = param(params, 'sideSpeed');
  }

  update(m: Movable, dt: number, { target }: MoveContext): void {
    m.y += m.speed * dt;
    if (m.y < target.y) m.x += clamp(target.x - m.x, -this.sideSpeed * dt, this.sideSpeed * dt);
  }
}
