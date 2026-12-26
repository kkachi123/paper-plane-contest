import { Registry } from '../../core/Registry.js';
import { Bounce } from './Bounce.js';
import { Chase } from './Chase.js';
import { Hold } from './Hold.js';
import { HoldCharge } from './HoldCharge.js';
import { Hop } from './Hop.js';
import type { MovePatternFactory } from './IMovePattern.js';
import { Plunge } from './Plunge.js';
import { StraightDown } from './StraightDown.js';
import { Winding } from './Winding.js';
import { ZigZag } from './ZigZag.js';

export class MovePatternRegistry extends Registry<MovePatternFactory> {
  constructor() {
    super('move pattern');
  }
}

/** 기본 이동 패턴 등록. 새 패턴은 클래스를 만들고 여기 한 줄 추가. */
export const registerMovePatterns = (moves: MovePatternRegistry): void => {
  moves
    .register('straightDown', () => new StraightDown())
    .register('zigzag', (p) => new ZigZag(p))
    .register('winding', (p) => new Winding(p))
    .register('bounce', (p) => new Bounce(p))
    .register('chase', (p) => new Chase(p))
    .register('plunge', (p) => new Plunge(p))
    .register('hop', (p) => new Hop(p))
    .register('hold', (p) => new Hold(p))
    .register('holdCharge', (p) => new HoldCharge(p));
};
