import type { TipId } from '../../config/text.js';
import type { IStorage } from '../../core/storage/IStorage.js';

const KEY = 'tipsSeen';

/** 처음 한 번만 보여 주는 안내를 기억한다. 무엇을 언제 보여 줄지는 부르는 화면이 정한다. */
export class TipBook {
  constructor(private readonly storage: IStorage) {}

  isNew(id: TipId): boolean {
    return !this.seen.includes(id);
  }

  /** 아직 안 본 안내면 본 것으로 적고 true. */
  take(id: TipId): boolean {
    if (!this.isNew(id)) return false;
    this.storage.set(KEY, [...this.seen, id]);
    return true;
  }

  private get seen(): string[] {
    return this.storage.get<string[]>(KEY, []);
  }
}
