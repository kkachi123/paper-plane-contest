import type { IStorage } from '../../core/storage/IStorage.js';
import type { BossRecord, RunRecord } from './RunRecord.js';

const KEY = 'bossMarks';

/** 몇 번째 보스까지 갔는지와, 보스마다 가장 빨랐던 시간과 가장 적게 맞은 횟수. 화면에 보여 주기만 하고 얻는 판단에는 쓰지 않는다(서로 다른 판이 섞여 있다). */
export class BossMarks {
  constructor(private readonly storage: IStorage) {}

  /** 가장 멀리 갔을 때 이긴 보스 수 */
  get reached(): number {
    return this.list.length;
  }

  /** order번째 보스의 가장 좋은 기록. 이긴 적이 없으면 undefined */
  at(order: number): BossRecord | undefined {
    return this.list[order - 1];
  }

  submit({ bosses }: RunRecord): void {
    if (bosses.length === 0) return;
    const old = this.list;
    const best = (a: BossRecord | undefined, b: BossRecord): BossRecord => (a ? { sec: Math.min(a.sec, b.sec), hits: Math.min(a.hits, b.hits), fightHits: Math.min(a.fightHits, b.fightHits) } : b);
    this.storage.set(KEY, [...bosses.map((b, i) => best(old[i], b)), ...old.slice(bosses.length)]);
  }

  private get list(): BossRecord[] {
    return this.storage.get<BossRecord[]>(KEY, []);
  }
}
