import type { EventBus } from '../../core/EventBus.js';
import type { RunEvents } from '../RunEvents.js';

/** 이번 판에서 어떤 스킬이 나왔고 무엇을 골랐는지, 무엇에 떨어졌는지 적는다. */
export class ChoiceLog {
  readonly offered: Record<string, number> = {};
  readonly picked: Record<string, number> = {};
  cause = '';

  constructor(events: EventBus<RunEvents>) {
    const count = (bag: Record<string, number>, id: string): void => {
      bag[id] = (bag[id] ?? 0) + 1;
    };
    events.on('skillsOffered', ({ ids }) => ids.forEach((id) => count(this.offered, id)));
    events.on('skillPicked', ({ id }) => count(this.picked, id));
    events.on('playerDied', ({ cause }) => (this.cause = cause));
  }
}
