import type { EventBus } from '../../core/EventBus.js';
import type { BossRecord, RunRecord } from '../records/RunRecord.js';
import type { RunEvents } from '../RunEvents.js';
import type { FlightLog } from './FlightLog.js';

/** 한 판의 이벤트를 듣고 보스마다 걸린 시간과 맞은 횟수를 적는다. 무엇을 얻는지는 모른다. */
export class RunRecorder {
  private readonly bosses: BossRecord[] = [];
  /** 이번 판에 맞은 횟수. 방패나 무적으로 막은 것은 세지 않는다 */
  hits = 0;
  /** 지금 보스가 나타났을 때까지 맞은 횟수 */
  private hitsBefore = 0;

  constructor(events: EventBus<RunEvents>, log: FlightLog) {
    events.on('playerHit', () => this.hits++);
    events.on('bossArrived', () => (this.hitsBefore = this.hits));
    events.on('bossDefeated', () => this.bosses.push({ sec: log.time, hits: this.hits, fightHits: this.hits - this.hitsBefore }));
  }

  get record(): RunRecord {
    return { bosses: [...this.bosses] };
  }
}
