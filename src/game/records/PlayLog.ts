import type { IStorage } from '../../core/storage/IStorage.js';

export type Counts = Record<string, number>;

/** 한 판의 기록. */
export interface PlayRecord {
  /** 끝난 때(ms) */
  at: number;
  sec: number;
  meters: number;
  level: number;
  kills: number;
  gold: number;
  bosses: number;
  /** 탈락 원인(적 이름) */
  cause: string;
  /** 스킬 id별 카드로 나온 횟수와 고른 횟수 */
  offered: Counts;
  picked: Counts;
  /** 수치 조절을 바꾼 채 한 판. 판정에서 뺀다 */
  tuned: boolean;
  /** 결과 화면에서 다음 판까지 걸린 시간(초, 강화소에 있던 시간 제외). 이어서 하지 않았으면 null */
  restartSec: number | null;
}

export interface Purchase {
  at: number;
  id: string;
  level: number;
}

interface LogData {
  runs: PlayRecord[];
  purchases: Purchase[];
}

const KEY = 'playLog';
/** 저장 공간을 넘치지 않게 남겨 두는 최근 판 수 */
const KEEP = 500;

/** 판이 끝날 때마다 기록을 쌓고, 다음 판까지 걸린 시간을 잰다. */
export class PlayLog {
  /** 마지막 판이 끝난 때. 페이지를 새로 열면 이어서 한 것으로 치지 않는다 */
  private endedAt: number | null = null;
  private shopFrom: number | null = null;
  private shopMs = 0;

  constructor(
    private readonly storage: IStorage,
    private readonly now: () => number = Date.now,
  ) {}

  get data(): LogData {
    return this.storage.get<LogData>(KEY, { runs: [], purchases: [] });
  }

  runStarted(): void {
    if (this.endedAt === null) return;
    const { runs, purchases } = this.data;
    const last = runs[runs.length - 1];
    if (last) {
      last.restartSec = Math.round((this.now() - this.endedAt - this.shopMs) / 100) / 10;
      this.storage.set(KEY, { runs, purchases });
    }
    this.endedAt = null;
  }

  runEnded(record: Omit<PlayRecord, 'at' | 'restartSec'>): void {
    const { runs, purchases } = this.data;
    this.endedAt = this.now();
    this.shopMs = 0;
    runs.push({ ...record, at: this.endedAt, restartSec: null });
    this.storage.set(KEY, { runs: runs.slice(-KEEP), purchases });
  }

  shopOpened(): void {
    this.shopFrom = this.now();
  }

  shopClosed(): void {
    if (this.shopFrom !== null) this.shopMs += this.now() - this.shopFrom;
    this.shopFrom = null;
  }

  purchased(id: string, level: number): void {
    const { runs, purchases } = this.data;
    purchases.push({ at: this.now(), id, level });
    this.storage.set(KEY, { runs, purchases });
  }

  clear(): void {
    this.storage.remove(KEY);
    this.endedAt = null;
  }
}
