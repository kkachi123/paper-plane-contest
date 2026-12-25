import type { EventBus } from '../../core/EventBus.js';
import type { LevelDef } from '../../config/types.js';
import type { PlayerStats } from '../PlayerStats.js';
import type { RunEvents } from '../RunEvents.js';

/** 처치 경험치를 모아 레벨을 올리고, 아직 고르지 않은 레벨업 수를 센다. */
export class LevelSystem {
  level = 1;
  xp = 0;
  private pending = 0;
  private readonly off: () => void;

  constructor(
    private readonly events: EventBus<RunEvents>,
    private readonly def: LevelDef,
    private readonly stats: PlayerStats,
  ) {
    this.off = events.on('enemyKilled', ({ enemy }) => this.gain(enemy.def.xp * this.stats.xpMul));
  }

  /** 다음 레벨까지 필요한 경험치. */
  get need(): number {
    return Math.max(1, Math.round(this.def.firstXp * this.def.growth ** (this.level - 1)));
  }

  /** 0~1 진행도(HUD 막대). */
  get progress(): number {
    return Math.min(1, this.xp / this.need);
  }

  gain(amount: number): void {
    this.xp += amount;
    while (this.xp >= this.need) {
      this.xp -= this.need;
      this.level++;
      this.pending++;
      this.events.emit('levelUp', { level: this.level });
    }
  }

  /** 레벨과 상관없이 스킬을 고를 차례를 더 준다. */
  grantPicks(count: number): void {
    this.pending += count;
  }

  /** 고를 차례가 남았으면 하나 꺼내고 true. */
  takePending(): boolean {
    if (this.pending <= 0) return false;
    this.pending--;
    return true;
  }

  dispose(): void {
    this.off();
  }
}
