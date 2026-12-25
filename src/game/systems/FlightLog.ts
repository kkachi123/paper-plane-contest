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

  /** 이 속도 비율일 때의 초속(m) */
  speed(power: number): number {
    return (this.def.flySpeed * power) / this.def.pxPerMeter;
  }

  /** 앞으로 나아간다. power는 속도 비율(레벨과 질주로 커지고, 보스 앞과 추락 때 작아진다). */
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
