import type { ClosetItem, WearSlot } from '../../config/closet.js';
import type { Closet } from './Closet.js';

/** 칸에 늘어놓고 고르는 것 한 벌. 화면은 무엇을 고르는지 몰라도 된다. */
export interface IRack {
  list(): ClosetItem[];
  isWorn(item: ClosetItem): boolean;
  wear(item: ClosetItem): boolean;
}

/** 코디 자리 하나의 것들. */
export class SlotRack implements IRack {
  constructor(
    private readonly closet: Closet,
    private readonly slot: WearSlot,
  ) {}

  list(): ClosetItem[] {
    return this.closet.list(this.slot);
  }

  isWorn(item: ClosetItem): boolean {
    return this.closet.worn(this.slot) === item;
  }

  wear(item: ClosetItem): boolean {
    return this.closet.wear(item);
  }
}

/** 비행기의 외형. 능력은 강화소에서 따로 고른다. */
export class LookRack implements IRack {
  constructor(private readonly closet: Closet) {}

  list(): ClosetItem[] {
    return this.closet.list('plane');
  }

  isWorn(item: ClosetItem): boolean {
    return this.closet.lookPlane === item;
  }

  wear(item: ClosetItem): boolean {
    return item.slot === 'plane' && this.closet.wearLook(item);
  }
}
