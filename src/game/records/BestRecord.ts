import type { IStorage } from '../../core/storage/IStorage.js';

const KEY = 'bestMeters';

/** 최고 거리(m) 저장과 비교. */
export class BestRecord {
  constructor(private readonly storage: IStorage) {}

  get value(): number {
    return this.storage.get<number>(KEY, 0);
  }

  /** 새 기록이면 저장하고 true. */
  submit(meters: number): boolean {
    if (meters <= this.value) return false;
    this.storage.set(KEY, meters);
    return true;
  }
}
