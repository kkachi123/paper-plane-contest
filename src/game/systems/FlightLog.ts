import type { WorldDef } from '../../config/types.js';
import type { EventBus } from '../../core/EventBus.js';
import type { RunEvents } from '../RunEvents.js';

/** 이번 비행의 기록: 시간, 날아간 거리, 처치 수. */
export class FlightLog {
  time = 0;
  kills = 0;
  /** 날아간 거리(px) */
  distance = 0;
  private readonly off: () => void;

  constructor(
    events: EventBus<RunEvents>,
    private readonly def: WorldDef,
  ) {
    this.off = events.on('enemyKilled', () => this.kills++);
  }

  get meters(): number {
    return Math.floor(this.distance / this.def.pxPerMeter);
  }

  /** 앞으로 나아간다. power는 속도 비율(던진 직후와 추락 때 1보다 작다). */
  advance(dt: number, power = 1): void {
    this.distance += this.def.flySpeed * power * dt;
  }

  tick(dt: number): void {
    this.time += dt;
  }

  dispose(): void {
    this.off();
  }
}
