import { biomes, scenery as cfg, type BiomeDef } from '../../config/scenery.js';
import type { EncounterDef } from '../../config/types.js';
import type { EventBus } from '../../core/EventBus.js';
import type { RunEvents } from '../RunEvents.js';
import type { Scenery } from '../scenery/Scenery.js';

/** 날아간 거리로 지금 풍경과 출연표를 알아내고, 새 풍경에 들어서면 알린다. */
export class JourneySystem {
  /** 출발부터 센 풍경 번호 */
  private section = 0;

  constructor(
    private readonly events: EventBus<RunEvents>,
    private readonly scenery: Scenery,
    private readonly encounters: Record<string, EncounterDef>,
  ) {}

  /** section번째 풍경. 생략하면 지금 풍경 */
  biome(section = this.section): BiomeDef {
    return biomes[section % biomes.length];
  }

  nextBiome(): BiomeDef {
    return this.biome(this.section + 1);
  }

  /** section번째 풍경의 출연표. 생략하면 지금 풍경 */
  encounter(section = this.section): EncounterDef {
    const { id } = this.biome(section);
    const found = this.encounters[id];
    if (!found) throw new Error(`Missing encounter: '${id}'`);
    return found;
  }

  /** section번째 풍경의 끝(다음 풍경으로 섞이기 직전) 거리(px). */
  gate(section: number): number {
    return (section + 1) * cfg.biomeLength - cfg.blend;
  }

  /** section번째 풍경까지 이미 돈 바퀴 수. 생략하면 지금까지 */
  laps(section = this.section): number {
    return Math.floor(section / biomes.length);
  }

  update(distance: number): void {
    const now = this.scenery.section(distance);
    if (now === this.section) return;
    this.section = now;
    this.events.emit('biomeEntered', { name: this.biome().name, home: now % biomes.length === 0 });
  }
}
