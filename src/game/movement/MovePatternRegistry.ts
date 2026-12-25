import { Registry } from '../../core/Registry.js';
import type { ApproachDef } from '../../config/types.js';
import { Approach } from './Approach.js';
import { Hold } from './Hold.js';
import { HoldCharge } from './HoldCharge.js';
import type { MovePatternFactory } from './IMovePattern.js';
import { StraightDown } from './StraightDown.js';
import { ZigZag } from './ZigZag.js';

export class MovePatternRegistry extends Registry<MovePatternFactory> {
  constructor() {
    super('move pattern');
  }
}

/** 기본 이동 패턴 등록. 새 패턴은 클래스를 만들고 여기 한 줄 추가. 모든 패턴은 멀리서 다가온 뒤 시작한다. */
export const registerMovePatterns = (moves: MovePatternRegistry, approach: ApproachDef): void => {
  const far = (make: MovePatternFactory): MovePatternFactory => (p) => new Approach(make(p), approach);
  moves
    .register('straightDown', far(() => new StraightDown()))
    .register('zigzag', far((p) => new ZigZag(p)))
    .register('hold', far((p) => new Hold(p)))
    .register('holdCharge', far((p) => new HoldCharge(p)));
};
