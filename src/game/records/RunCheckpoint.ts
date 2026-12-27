import type { IStorage } from '../../core/storage/IStorage.js';
import { emptyRecord } from './RunRecord.js';
import type { RunEarnings } from './RunSettlement.js';

const KEY = 'openRun';

/** 아직 끝나지 않은 판에서 지금까지 번 것. 판을 정산하면 지우므로, 게임을 켤 때 남아 있으면 도중에 꺼진 판이다. */
export class RunCheckpoint {
  constructor(private readonly storage: IStorage) {}

  save({ meters, sec, gold, bosses, record }: RunEarnings): void {
    if (meters > 0 || gold > 0) this.storage.set<RunEarnings>(KEY, { meters, sec, gold, bosses, record });
  }

  get saved(): RunEarnings | null {
    const saved = this.storage.get<RunEarnings | null>(KEY, null);
    // 예전 판에서 저장한 것에는 보스별 기록과 시간이 없다
    return saved && { ...saved, record: saved.record ?? emptyRecord, sec: saved.sec ?? 0 };
  }

  clear(): void {
    this.storage.remove(KEY);
  }
}
