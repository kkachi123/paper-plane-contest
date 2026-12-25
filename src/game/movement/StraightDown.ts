import type { IMovePattern, Movable } from './IMovePattern.js';

/** 위에서 아래로 곧게 내려온다. */
export class StraightDown implements IMovePattern {
  update(m: Movable, dt: number): void {
    m.y += m.speed * dt;
  }
}
