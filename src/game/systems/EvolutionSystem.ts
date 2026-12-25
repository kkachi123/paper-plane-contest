import type { EvolutionDef, EvolutionStage } from '../../config/types.js';
import type { EventBus } from '../../core/EventBus.js';
import type { PlayerStats } from '../PlayerStats.js';
import type { RunEvents } from '../RunEvents.js';

/** 레벨에 따라 비행기를 다음 단계로 진화시키고, 단계마다 탄 피해를 올린다. 스킬 카드에 가리지 않게, 카드를 고르고 다시 날기 시작할 때 진화한다. */
export class EvolutionSystem {
  private index = 0;
  private level = 1;

  constructor(
    private readonly events: EventBus<RunEvents>,
    private readonly def: EvolutionDef,
    private readonly stats: PlayerStats,
  ) {
    events.on('levelUp', ({ level }) => (this.level = level));
  }

  get stage(): EvolutionStage {
    return this.def.stages[this.index];
  }

  update(): void {
    const next = Math.min(this.def.stages.length - 1, Math.floor(this.level / this.def.everyLevels));
    if (next <= this.index) return;
    this.stats.damageMul += this.def.damagePerStage * (next - this.index);
    this.index = next;
    this.events.emit('planeEvolved', { stage: next });
  }
}
