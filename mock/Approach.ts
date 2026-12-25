import { clamp, lerp } from '../src/core/math.js';
import type { IMovePattern, Movable, MoveContext, MovePatternFactory } from '../src/game/movement/IMovePattern.js';
import { MovePatternRegistry } from '../src/game/movement/MovePatternRegistry.js';
import { look } from './config.js';

/** 멀리서 빠르게 다가온 뒤, 판 안(y ≥ 0)에 들어오면 원래 움직임을 시작한다. */
class Approach implements IMovePattern {
  constructor(private readonly inner: IMovePattern) {}

  update(m: Movable, dt: number, ctx: MoveContext): void {
    if (m.y >= 0) return this.inner.update(m, dt, ctx);
    const a = look.approach;
    m.y += lerp(m.speed, a.speed, clamp(-m.y / a.slowZone, 0, 1)) * dt;
  }
}

/** 모든 이동 패턴에 다가오기를 덧씌운다. 기존 패턴 코드는 바뀌지 않는다. */
export class ApproachRegistry extends MovePatternRegistry {
  override get(id: string): MovePatternFactory {
    const make = super.get(id);
    return (params) => new Approach(make(params));
  }
}
