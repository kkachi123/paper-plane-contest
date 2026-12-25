import type { IStorage } from '../core/storage/IStorage.js';

const KEY = 'bestScore';

/** 최고 기록 저장과 비교. */
export class BestScore {
  constructor(private readonly storage: IStorage) {}

  get value(): number {
    return this.storage.get<number>(KEY, 0);
  }

  /** 새 기록이면 저장하고 true. */
  submit(score: number): boolean {
    if (score <= this.value) return false;
    this.storage.set(KEY, score);
    return true;
  }
}
