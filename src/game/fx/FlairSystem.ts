import { dust, ember, type FlairDef } from '../../config/flairs.js';
import type { FxDef } from '../../config/types.js';
import type { EventBus } from '../../core/EventBus.js';
import type { Vec2 } from '../../core/math.js';
import type { RunEvents } from '../RunEvents.js';
import { confetti } from './confetti.js';
import type { FxSystem } from './FxSystem.js';

const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

/** 능력을 키운 비행기가 흩날리는 것들: 뒤로 날리는 조각, 더 커진 폭발, 출발할 때의 색종이. */
export class FlairSystem {
  private due = 0;

  constructor(
    events: EventBus<RunEvents>,
    private readonly fx: FxSystem,
    private readonly flair: FlairDef,
    /** 비행기의 위치(살아 있는 참조) */
    private readonly plane: Vec2,
    def: FxDef,
    width: number,
  ) {
    if (flair.party) events.on('departed', () => confetti(fx, def, width));
    events.on('exploded', ({ x, y, radius }) => this.embers(x, y, radius, flair.embers ?? 0));
  }

  update(dt: number): void {
    const d = this.flair.dust;
    if (!d) return;
    this.due += dt * d.perSec;
    while (this.due >= 1) {
      this.due--;
      this.fx.add({
        kind: d.kind, x: this.plane.x + (Math.random() - 0.5) * dust.spreadX, y: this.plane.y + dust.behind, vx: (Math.random() - 0.5) * dust.driftX, vy: dust.speed * (0.7 + Math.random() * 0.6),
        size: d.size * (0.6 + Math.random() * 0.8), color: pick(d.colors), sec: dust.sec * (0.7 + Math.random() * 0.6),
      });
    }
  }

  private embers(x: number, y: number, radius: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const smoke = i % 3 === 0;
      this.fx.burst(radius * (0.6 + Math.random() * 2), { kind: 'puff', x, y, size: ember.size * (0.6 + Math.random()), color: smoke ? ember.smoke : pick(ember.fire), sec: ember.sec * (smoke ? 1.5 : 1) * (0.7 + Math.random() * 0.6) });
    }
  }
}
