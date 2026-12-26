import { wearSlots, type ClosetItem, type PlaneItem, type SlotId, type UnlockDef } from '../../config/closet.js';
import type { Outfit } from '../../config/crowd.js';
import type { IStorage } from '../../core/storage/IStorage.js';
import type { Wallet } from '../economy/Wallet.js';

const BOUGHT = 'closetBought';
const WORN = 'closetWorn';
const SEEN = 'closetSeen';
const EARNED = 'closetEarned';

/** 조건으로 얻는 것들을 재는 값: 지금까지 쓰러뜨린 보스 수, 한 판에 지구를 돈 최고 바퀴 수, 최고 거리(m). */
export type Progress = Record<Exclude<UnlockDef['kind'], 'free' | 'gold'>, () => number>;

/** 옷장: 비행기와 코디를 얻고 갈아입는다. 화면과 능력은 모른다. */
export class Closet {
  constructor(
    private readonly items: readonly ClosetItem[],
    private readonly base: Outfit,
    private readonly progress: Progress,
    private readonly storage: IStorage,
    private readonly wallet: Wallet,
  ) {}

  list(slot: SlotId): ClosetItem[] {
    return this.items.filter((i) => i.slot === slot);
  }

  owns(item: ClosetItem): boolean {
    const { unlock: u } = item;
    if (u.kind === 'free') return true;
    return u.kind === 'gold' ? this.bought.includes(item.id) : this.earned.includes(item.id) || this.reached(item);
  }

  /** 조건을 채운 것을 얻은 것으로 저장한다. 한 번 얻으면 기록이나 조건이 달라져도 다시 잠기지 않는다. 판이 끝날 때와 게임을 켤 때 부른다. */
  collect(): void {
    const had = this.earned;
    const fresh = this.items.filter((i) => this.reached(i) && !had.includes(i.id)).map((i) => i.id);
    if (fresh.length > 0) this.storage.set(EARNED, [...had, ...fresh]);
  }

  /** 모두 얻은 것으로 저장한다(테스트용). 새로 얻었다는 표시는 하지 않는다. */
  openAll(): void {
    const all = this.items.map((i) => i.id);
    for (const key of [BOUGHT, EARNED, SEEN]) this.storage.set(key, all);
  }

  /** 조건을 얼마나 채웠는지. 조건으로 얻는 것이 아니면 null. */
  achieved({ unlock: u }: ClosetItem): number | null {
    return u.kind === 'free' || u.kind === 'gold' ? null : Math.min(u.amount, this.progress[u.kind]());
  }

  canBuy(item: ClosetItem): boolean {
    return item.unlock.kind === 'gold' && !this.owns(item) && this.wallet.gold >= item.unlock.amount;
  }

  /** 사서 바로 입는다. 못 사면 false. */
  buy(item: ClosetItem): boolean {
    if (item.unlock.kind !== 'gold' || this.owns(item) || !this.wallet.spend(item.unlock.amount)) return false;
    this.storage.set(BOUGHT, [...this.bought, item.id]);
    return this.wear(item);
  }

  wear(item: ClosetItem): boolean {
    if (!this.owns(item)) return false;
    this.storage.set(WORN, { ...this.wornIds, [item.slot]: item.id });
    return true;
  }

  worn(slot: SlotId): ClosetItem {
    const list = this.list(slot);
    return list.find((i) => i.id === this.wornIds[slot] && this.owns(i)) ?? list[0];
  }

  /** 지금 타는 비행기. */
  get plane(): PlaneItem {
    const item = this.worn('plane');
    if (item.slot !== 'plane') throw new Error('비행기 목록이 비어 있음');
    return item;
  }

  /** 지금 옷차림. trying을 주면 그것을 걸쳐 본 모습. */
  outfit(trying?: ClosetItem): Outfit {
    let look = this.base;
    for (const slot of wearSlots) {
      const item = trying?.slot === slot ? trying : this.worn(slot);
      if (item.slot !== 'plane') look = { ...look, ...item.look };
    }
    return look;
  }

  /** 조건을 채워 얻었는데 아직 옷장에서 보지 못한 것이 있다. */
  get hasNews(): boolean {
    return this.news.length > 0;
  }

  isNew(item: ClosetItem): boolean {
    return this.news.includes(item);
  }

  markSeen(slot: SlotId): void {
    const fresh = this.news.filter((i) => i.slot === slot).map((i) => i.id);
    if (fresh.length > 0) this.storage.set(SEEN, [...this.storage.get<string[]>(SEEN, []), ...fresh]);
  }

  private get news(): ClosetItem[] {
    const seen = this.storage.get<string[]>(SEEN, []);
    return this.items.filter((i) => this.achieved(i) !== null && this.owns(i) && !seen.includes(i.id));
  }

  /** 지금 기록으로 조건을 채웠는지. */
  private reached({ unlock: u }: ClosetItem): boolean {
    return u.kind !== 'free' && u.kind !== 'gold' && this.progress[u.kind]() >= u.amount;
  }

  /** 기록으로 얻은 것들. 저장이 없던 때에 얻은 것은 옷장에서 본 목록으로 되찾는다. */
  private get earned(): string[] {
    return [...new Set([...this.storage.get<string[]>(EARNED, []), ...this.storage.get<string[]>(SEEN, [])])];
  }

  private get bought(): string[] {
    return this.storage.get<string[]>(BOUGHT, []);
  }

  private get wornIds(): Partial<Record<SlotId, string>> {
    return this.storage.get<Partial<Record<SlotId, string>>>(WORN, {});
  }
}
