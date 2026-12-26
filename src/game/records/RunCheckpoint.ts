import type { IStorage } from '../../core/storage/IStorage.js';
import type { RunEarnings } from './RunSettlement.js';

const KEY = 'openRun';

/** 아직 끝나지 않은 판에서 지금까지 번 것. 판을 정산하면 지우므로, 게임을 켤 때 남아 있으면 도중에 꺼진 판이다. */
export class RunCheckpoint {
  constructor(private readonly storage: IStorage) {}

  save({ meters, gold, bosses }: RunEarnings): void {
    if (meters > 0 || gold > 0) this.storage.set<RunEarnings>(KEY, { meters, gold, bosses });
  }

  get saved(): RunEarnings | null {
    return this.storage.get<RunEarnings | null>(KEY, null);
  }

  clear(): void {
    this.storage.remove(KEY);
  }
}
