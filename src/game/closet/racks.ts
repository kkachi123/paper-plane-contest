import { type ClosetItem, type SlotId } from '../../config/closet.js';
import type { Closet } from './Closet.js';

/** 꾸미기 화면의 칸 하나에 놓이는 것 */
export interface Choice {
  item: ClosetItem;
  /** '능력과 같게' 칸. item은 지금 타는 비행기다 */
  same?: boolean;
}

/** 칸에 늘어놓고 고르는 것 한 벌. 화면은 무엇을 고르는지 몰라도 된다. */
export interface IRack {
  list(): Choice[];
  isWorn(choice: Choice): boolean;
  wear(choice: Choice): boolean;
}

/** 자리 하나의 것들. 비행기 자리라면 능력을 고르는 셈이다. */
export class SlotRack implements IRack {
  constructor(
    private readonly closet: Closet,
    private readonly slot: SlotId,
  ) {}

  list(): Choice[] {
    return this.closet.list(this.slot).map((item) => ({ item }));
  }

  isWorn({ item }: Choice): boolean {
    return this.closet.worn(this.slot) === item;
  }

  wear({ item }: Choice): boolean {
    return this.closet.wear(item);
  }
}

/** 비행기의 외형만 고른다. 맨 앞은 능력과 같게 두는 칸이다. */
export class LookRack implements IRack {
  constructor(private readonly closet: Closet) {}

  list(): Choice[] {
    return [{ item: this.closet.plane, same: true }, ...this.closet.list('plane').map((item) => ({ item }))];
  }

  isWorn({ item, same }: Choice): boolean {
    return this.closet.borrowed === (same ? null : item);
  }

  wear({ item, same }: Choice): boolean {
    return this.closet.wearLook(same || item.slot !== 'plane' ? null : item);
  }
}
