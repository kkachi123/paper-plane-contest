import type { EventBus } from '../../core/EventBus.js';
import type { RunEvents } from '../RunEvents.js';
import type { Dex } from './Dex.js';
import { dexKey } from './dexPages.js';

/** 한 판의 이벤트를 듣고 만난 것을 도감에 알린다. 새로 등록되면 이벤트로 알린다. */
export class DexRecorder {
  /** 이번 판에 새로 등록한 수 */
  added = 0;

  constructor(
    private readonly events: EventBus<RunEvents>,
    private readonly dex: Dex,
  ) {
    events.on('enemyKilled', ({ enemy }) => this.meet(dexKey.monster(enemy.def.id)));
    events.on('skillLearned', ({ def }) => this.meet(dexKey.skill(def.id)));
    events.on('buildRaised', ({ group }) => this.meet(dexKey.build(group.id)));
    events.on('ultimateGained', ({ group }) => this.meet(dexKey.ultimate(group.id)));
    events.on('itemTaken', ({ def }) => this.meet(dexKey.item(def.id)));
  }

  private meet(key: string): void {
    const entry = this.dex.meet(key);
    if (!entry) return;
    this.added++;
    this.events.emit('dexAdded', { entry });
  }
}
