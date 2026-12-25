import { Registry } from '../../core/Registry.js';
import { HoverStop } from './HoverStop.js';
import type { MovePatternFactory } from './IMovePattern.js';
import { StraightDown } from './StraightDown.js';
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
    .register('hoverStop', (p) => new HoverStop(p));
};
