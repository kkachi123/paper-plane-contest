import { biomes } from '../../config/scenery.js';
import type { EventBus } from '../../core/EventBus.js';
import type { RunEvents } from '../RunEvents.js';
import type { Scenery } from '../scenery/Scenery.js';

/** 날아간 거리로 지금 풍경을 알아내고, 새 풍경에 들어서면 알린다. */
export class JourneySystem {
  private section = 0;

  constructor(
    private readonly events: EventBus<RunEvents>,
    private readonly scenery: Scenery,
  ) {}

  get biomeName(): string {
    return biomes[this.section % biomes.length].name;
  }

  update(distance: number): void {
    const now = this.scenery.section(distance);
    if (now === this.section) return;
    this.section = now;
    this.events.emit('biomeEntered', { name: this.biomeName, home: now % biomes.length === 0 });
  }
}
