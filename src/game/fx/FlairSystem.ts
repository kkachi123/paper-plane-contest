import { ember, type FlairDef } from '../../config/flairs.js';
import type { FxDef } from '../../config/types.js';
import type { EventBus } from '../../core/EventBus.js';
import type { Vec2 } from '../../core/math.js';
import type { RunEvents } from '../RunEvents.js';
import { FlairDust, pick } from './FlairDust.js';
import { confetti } from './confetti.js';
import type { FxSystem } from './FxSystem.js';

/** 능력을 키운 비행기가 흩날리는 것들: 뒤로 날리는 조각, 더 커진 폭발, 출발할 때의 색종이. */
export class FlairSystem {
  private readonly dust: FlairDust;

  constructor(
    events: EventBus<RunEvents>,
    private readonly fx: FxSystem,
    private readonly flair: FlairDef,
    /** 비행기의 위치(살아 있는 참조) */
    private readonly plane: Vec2,
    def: FxDef,
    width: number,
  ) {
    this.dust = new FlairDust(fx);
    if (flair.party) events.on('departed', () => confetti(fx, def, width));
    events.on('exploded', ({ x, y, radius }) => this.embers(x, y, radius, flair.embers ?? 0));
  }

  update(dt: number): void {
    this.dust.update(dt, this.plane, this.flair);
  }

  private embers(x: number, y: number, radius: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const smoke = i % 3 === 0;
      this.fx.burst(radius * (0.6 + Math.random() * 2), { kind: 'puff', x, y, size: ember.size * (0.6 + Math.random()), color: smoke ? ember.smoke : pick(ember.fire), sec: ember.sec * (smoke ? 1.5 : 1) * (0.7 + Math.random() * 0.6) });
    }
  }
}
