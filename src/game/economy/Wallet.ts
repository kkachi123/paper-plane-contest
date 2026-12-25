import type { IStorage } from '../../core/storage/IStorage.js';

const KEY = 'gold';

/** 판이 끝나도 남는 골드. */
export class Wallet {
  constructor(private readonly storage: IStorage) {}

  get gold(): number {
    return this.storage.get<number>(KEY, 0);
  }

  add(amount: number): void {
    this.storage.set(KEY, this.gold + amount);
  }

  /** 모자라면 쓰지 않고 false. */
  spend(amount: number): boolean {
    if (this.gold < amount) return false;
    this.add(-amount);
    return true;
  }

  clear(): void {
    this.storage.remove(KEY);
  }
}
