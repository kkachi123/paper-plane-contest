import type { GoldDef } from '../../config/types.js';
import type { EventBus } from '../../core/EventBus.js';
import type { PlayerStats } from '../PlayerStats.js';
import type { RunEvents } from '../RunEvents.js';

/** 이번 판에서 처치로 번 골드를 센다. 1이 안 되는 나머지는 다음 처치에 얹는다. */
export class GoldSystem {
  total = 0;
  private rest = 0;

  constructor(
    events: EventBus<RunEvents>,
    private readonly stats: PlayerStats,
    private readonly def: GoldDef,
  ) {
    events.on('enemyKilled', ({ enemy }) => {
      this.rest += enemy.def.gold * this.stats.goldMul * this.def.scale;
      const amount = Math.floor(this.rest);
      if (amount <= 0) return;
      this.rest -= amount;
      this.total += amount;
      events.emit('goldGained', { amount, x: enemy.x, y: enemy.y });
    });
  }
}
