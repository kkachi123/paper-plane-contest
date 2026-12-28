import type { IStorage } from './IStorage.js';

/** 메모리에만 두는 저장소. 저장해 둔 덩어리의 내용을 들여다볼 때 쓴다. */
export class MemoryStorage implements IStorage {
  constructor(private readonly values: Record<string, unknown> = {}) {}

  get<T>(key: string, fallback: T): T {
    return key in this.values ? (this.values[key] as T) : fallback;
  }

  set<T>(key: string, value: T): void {
    this.values[key] = value;
  }

  remove(key: string): void {
    delete this.values[key];
  }
}
