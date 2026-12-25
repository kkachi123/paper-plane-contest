import type { EventBus } from '../../core/EventBus.js';
import type { ScoreDef } from '../../config/types.js';
import type { RunEvents } from '../RunEvents.js';

/** 처치 점수와 생존 점수를 합산한다. */
export class ScoreSystem {
  kills = 0;
  private killScore = 0;
  private elapsed = 0;
  private readonly off: () => void;

  constructor(
    events: EventBus<RunEvents>,
    private readonly def: ScoreDef,
  ) {
    this.off = events.on('enemyKilled', ({ enemy }) => {
      this.kills++;
      this.killScore += enemy.def.score;
    });
  }

  update(dt: number): void {
    this.elapsed += dt;
  }

  get time(): number {
    return this.elapsed;
  }

  get score(): number {
    return this.killScore + Math.floor(this.elapsed * this.def.perSecond);
  }

  dispose(): void {
    this.off();
  }
}
