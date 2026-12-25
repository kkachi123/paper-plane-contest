import type { ApproachDef } from '../../config/types.js';
import { clamp, lerp } from '../../core/math.js';
import type { IMovePattern, Movable, MoveContext } from './IMovePattern.js';

/** 멀리서 빠르게 다가온 뒤, 판 안(y ≥ 0)에 들어오면 감싼 패턴의 움직임을 시작한다. */
export class Approach implements IMovePattern {
  constructor(
    private readonly inner: IMovePattern,
    private readonly def: ApproachDef,
  ) {}

  update(m: Movable, dt: number, ctx: MoveContext): void {
    if (m.y >= 0) return this.inner.update(m, dt, ctx);
    m.y += lerp(m.speed, this.def.speed, clamp(-m.y / this.def.slowZone, 0, 1)) * dt;
  }
}
