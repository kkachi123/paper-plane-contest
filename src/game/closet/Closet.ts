import { wearSlots, type ClosetItem, type PlaneItem, type SlotId, type UnlockDef } from '../../config/closet.js';
import type { Outfit } from '../../config/crowd.js';
import type { IStorage } from '../../core/storage/IStorage.js';
import type { Wallet } from '../economy/Wallet.js';
import { emptyRecord, type RunRecord } from '../records/RunRecord.js';
import type { UnlockContext, UnlockProgress, UnlockRuleRegistry } from '../unlocks/IUnlockRule.js';
import { UnlockCondition } from '../unlocks/UnlockCondition.js';

const BOUGHT = 'closetBought';
const WORN = 'closetWorn';
const SEEN = 'closetSeen';
const EARNED = 'closetEarned';
const LOOK = 'planeLook';
const ABILITY_SEEN = 'abilitySeen';

/** 판이 바뀌어도 이어지는 기록들. 조건이 읽는다. */
export type LastingRecords = Omit<UnlockContext, 'run'>;

/** 옷장: 비행기와 코디를 얻고 갈아입는다. 화면과 능력, 규칙의 내용은 모른다. */
export class Closet {
  private readonly conditions = new Map<string, UnlockCondition>();

  constructor(
    private readonly items: readonly ClosetItem[],
    private readonly base: Outfit,
    private readonly records: LastingRecords,
    rules: UnlockRuleRegistry,
    private readonly storage: IStorage,
    private readonly wallet: Wallet,
  ) {
    for (const { id, unlock: u } of items) if (u.kind === 'record') this.conditions.set(id, new UnlockCondition(u.rules.map((d) => rules.get(d.kind)(d))));
  }

  list(slot: SlotId): ClosetItem[] {
    return this.items.filter((i) => i.slot === slot);
  }

  get planes(): PlaneItem[] {
    return this.items.filter((i) => i.slot === 'plane');
  }

  owns(item: ClosetItem): boolean {
    const { unlock: u } = item;
    if (u.kind === 'free') return true;
    return u.kind === 'gold' ? this.bought.includes(item.id) : this.earned.includes(item.id) || this.reached(item);
  }

  /** 조건을 채운 것을 얻은 것으로 저장하고, 이번에 새로 얻은 것을 돌려준다. 한 번 얻으면 기록이나 조건이 달라져도 다시 잠기지 않는다. 판이 끝날 때 그 판의 기록으로, 게임을 켤 때는 쌓인 기록만으로 부른다. */
  collect(run: RunRecord = emptyRecord): ClosetItem[] {
    const had = this.earned;
    const fresh = this.items.filter((i) => !had.includes(i.id) && this.reached(i, run));
    if (fresh.length > 0) this.storage.set(EARNED, [...had, ...fresh.map((i) => i.id)]);
    return fresh;
  }

  /** 얻는 법이 kinds인 것을 모두 얻은 것으로 저장한다(테스트용). 새로 얻었다는 표시는 하지 않는다. */
  openAll(kinds: readonly UnlockDef['kind'][] = ['gold', 'record']): void {
    const all = this.items.filter((i) => kinds.includes(i.unlock.kind));
    const ids = (kind: UnlockDef['kind']): string[] => all.filter((i) => i.unlock.kind === kind).map((i) => i.id);
    this.storage.set(BOUGHT, [...new Set([...this.bought, ...ids('gold')])]);
    this.storage.set(EARNED, [...new Set([...this.earned, ...ids('record')])]);
    this.storage.set(SEEN, [...new Set([...this.storage.get<string[]>(SEEN, []), ...ids('record')])]);
  }

  /** 조건에 얼마나 다가갔는지. 조건으로 얻는 것이 아니거나 아직 기록이 없으면 null. */
  progress(item: ClosetItem): UnlockProgress | null {
    return this.conditions.get(item.id)?.progress({ ...this.records, run: emptyRecord }) ?? null;
  }

  canBuy(item: ClosetItem): boolean {
    return item.unlock.kind === 'gold' && !this.owns(item) && this.wallet.gold >= item.unlock.amount;
  }

  /** 못 사면 false. */
  buy(item: ClosetItem): boolean {
    if (item.unlock.kind !== 'gold' || this.owns(item) || !this.wallet.spend(item.unlock.amount)) return false;
    this.storage.set(BOUGHT, [...this.bought, item.id]);
    return true;
  }

  /** 그 자리에 쓴다. 비행기면 능력만 바뀐다. */
  wear(item: ClosetItem): boolean {
    if (!this.owns(item)) return false;
    // 능력을 바꿔도 지금 보이는 비행기는 그대로 남는다
    if (item.slot === 'plane') {
      this.wearLook(this.lookPlane);
      this.seeAbilities([this.plane, item]);
    }
    this.storage.set(WORN, { ...this.wornIds, [item.slot]: item.id });
    return true;
  }

  worn(slot: SlotId): ClosetItem {
    const list = this.list(slot);
    return list.find((i) => i.id === this.wornIds[slot] && this.owns(i)) ?? list[0];
  }

  /** 지금 타는 비행기. 능력은 이 비행기의 것이다. */
  get plane(): PlaneItem {
    const item = this.worn('plane');
    if (item.slot !== 'plane') throw new Error('비행기 목록이 비어 있음');
    return item;
  }

  /** 눈에 보이는 비행기. 그림은 모두 이것으로 그린다. 외형을 고른 적이 없으면 타는 비행기 그대로다. */
  get lookPlane(): PlaneItem {
    const id = this.storage.get(LOOK, '');
    const item = this.items.find((i) => i.id === id);
    return item?.slot === 'plane' && this.owns(item) ? item : this.plane;
  }

  /** 외형만 바꾼다. 없는 비행기면 false. */
  wearLook(plane: PlaneItem): boolean {
    if (!this.owns(plane)) return false;
    this.storage.set(LOOK, plane.id);
    return true;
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

  /** 비행기를 얻어 새로 열렸는데 아직 강화소에서 보지 못한 능력. 이미 쓰고 있는 것은 뺀다. */
  get newAbilities(): ClosetItem[] {
    const seen = this.storage.get<string[]>(ABILITY_SEEN, []);
    return this.list('plane').filter((i) => i.unlock.kind !== 'free' && i !== this.plane && this.owns(i) && !seen.includes(i.id));
  }

  markAbilitiesSeen(): void {
    this.seeAbilities(this.newAbilities);
  }

  private seeAbilities(planes: readonly ClosetItem[]): void {
    const seen = this.storage.get<string[]>(ABILITY_SEEN, []);
    this.storage.set(ABILITY_SEEN, [...new Set([...seen, ...planes.map((i) => i.id)])]);
  }

  private get news(): ClosetItem[] {
    const seen = this.storage.get<string[]>(SEEN, []);
    return this.items.filter((i) => i.unlock.kind === 'record' && this.owns(i) && !seen.includes(i.id));
  }

  /** 조건을 채웠는지. run은 방금 끝난 판의 기록 */
  private reached(item: ClosetItem, run: RunRecord = emptyRecord): boolean {
    return this.conditions.get(item.id)?.isMet({ ...this.records, run }) ?? false;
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
