import { wearSlots } from '../../config/closet.js';
import { emptyRecord } from '../records/RunRecord.js';
import { UnlockCondition } from '../unlocks/UnlockCondition.js';
const BOUGHT = 'closetBought';
const WORN = 'closetWorn';
const SEEN = 'closetSeen';
const EARNED = 'closetEarned';
const LOOK = 'planeLook';
const ABILITY_SEEN = 'abilitySeen';
/** 옷장: 비행기와 코디를 얻고 갈아입는다. 화면과 능력, 규칙의 내용은 모른다. */
export class Closet {
    constructor(items, base, records, rules, storage, wallet) {
        this.items = items;
        this.base = base;
        this.records = records;
        this.storage = storage;
        this.wallet = wallet;
        this.conditions = new Map();
        for (const { id, unlock: u } of items)
            if (u.kind === 'record')
                this.conditions.set(id, new UnlockCondition(u.rules.map((d) => rules.get(d.kind)(d))));
    }
    list(slot) {
        return this.items.filter((i) => i.slot === slot);
    }
    get planes() {
        return this.items.filter((i) => i.slot === 'plane');
    }
    owns(item) {
        const { unlock: u } = item;
        if (u.kind === 'free')
            return true;
        return u.kind === 'gold' ? this.bought.includes(item.id) : this.earned.includes(item.id) || this.reached(item);
    }
    /** 조건을 채운 것을 얻은 것으로 저장하고, 이번에 새로 얻은 것을 돌려준다. 한 번 얻으면 기록이나 조건이 달라져도 다시 잠기지 않는다. 판이 끝날 때 그 판의 기록으로, 게임을 켤 때는 쌓인 기록만으로 부른다. */
    collect(run = emptyRecord) {
        const had = this.earned;
        const fresh = this.items.filter((i) => !had.includes(i.id) && this.reached(i, run));
        if (fresh.length > 0)
            this.storage.set(EARNED, [...had, ...fresh.map((i) => i.id)]);
        return fresh;
    }
    /** 얻는 법이 kinds인 것을 모두 얻은 것으로 저장한다(테스트용). 새로 얻었다는 표시는 하지 않는다. */
    openAll(kinds = ['gold', 'record']) {
        const all = this.items.filter((i) => kinds.includes(i.unlock.kind));
        const ids = (kind) => all.filter((i) => i.unlock.kind === kind).map((i) => i.id);
        this.storage.set(BOUGHT, [...new Set([...this.bought, ...ids('gold')])]);
        this.storage.set(EARNED, [...new Set([...this.earned, ...ids('record')])]);
        this.storage.set(SEEN, [...new Set([...this.storage.get(SEEN, []), ...ids('record')])]);
    }
    /** 조건에 얼마나 다가갔는지. 조건으로 얻는 것이 아니거나 아직 기록이 없으면 null. */
    progress(item) {
        return this.conditions.get(item.id)?.progress({ ...this.records, run: emptyRecord }) ?? null;
    }
    canBuy(item) {
        return item.unlock.kind === 'gold' && !this.owns(item) && this.wallet.gold >= item.unlock.amount;
    }
    /** 못 사면 false. */
    buy(item) {
        if (item.unlock.kind !== 'gold' || this.owns(item) || !this.wallet.spend(item.unlock.amount))
            return false;
        this.storage.set(BOUGHT, [...this.bought, item.id]);
        return true;
    }
    /** 그 자리에 쓴다. 비행기면 능력만 바뀐다. */
    wear(item) {
        if (!this.owns(item))
            return false;
        // 능력을 바꿔도 지금 보이는 비행기는 그대로 남는다
        if (item.slot === 'plane') {
            this.wearLook(this.lookPlane);
            this.seeAbilities([this.plane, item]);
        }
        this.storage.set(WORN, { ...this.wornIds, [item.slot]: item.id });
        return true;
    }
    worn(slot) {
        const list = this.list(slot);
        return list.find((i) => i.id === this.wornIds[slot] && this.owns(i)) ?? list[0];
    }
    /** 지금 타는 비행기. 능력은 이 비행기의 것이다. */
    get plane() {
        const item = this.worn('plane');
        if (item.slot !== 'plane')
            throw new Error('비행기 목록이 비어 있음');
        return item;
    }
    /** 눈에 보이는 비행기. 그림은 모두 이것으로 그린다. 외형을 고른 적이 없으면 타는 비행기 그대로다. */
    get lookPlane() {
        const id = this.storage.get(LOOK, '');
        const item = this.items.find((i) => i.id === id);
        return item?.slot === 'plane' && this.owns(item) ? item : this.plane;
    }
    /** 외형만 바꾼다. 없는 비행기면 false. */
    wearLook(plane) {
        if (!this.owns(plane))
            return false;
        this.storage.set(LOOK, plane.id);
        return true;
    }
    /** 지금 옷차림. trying을 주면 그것을 걸쳐 본 모습. */
    outfit(trying) {
        let look = this.base;
        for (const slot of wearSlots) {
            const item = trying?.slot === slot ? trying : this.worn(slot);
            if (item.slot !== 'plane')
                look = { ...look, ...item.look };
        }
        return look;
    }
    /** 조건을 채워 얻었는데 아직 옷장에서 보지 못한 것이 있다. */
    get hasNews() {
        return this.news.length > 0;
    }
    isNew(item) {
        return this.news.includes(item);
    }
    markSeen(slot) {
        const fresh = this.news.filter((i) => i.slot === slot).map((i) => i.id);
        if (fresh.length > 0)
            this.storage.set(SEEN, [...this.storage.get(SEEN, []), ...fresh]);
    }
    /** 비행기를 얻어 새로 열렸는데 아직 강화소에서 보지 못한 능력. 이미 쓰고 있는 것은 뺀다. */
    get newAbilities() {
        const seen = this.storage.get(ABILITY_SEEN, []);
        return this.list('plane').filter((i) => i.unlock.kind !== 'free' && i !== this.plane && this.owns(i) && !seen.includes(i.id));
    }
    markAbilitiesSeen() {
        this.seeAbilities(this.newAbilities);
    }
    seeAbilities(planes) {
        const seen = this.storage.get(ABILITY_SEEN, []);
        this.storage.set(ABILITY_SEEN, [...new Set([...seen, ...planes.map((i) => i.id)])]);
    }
    get news() {
        const seen = this.storage.get(SEEN, []);
        return this.items.filter((i) => i.unlock.kind === 'record' && this.owns(i) && !seen.includes(i.id));
    }
    /** 조건을 채웠는지. run은 방금 끝난 판의 기록 */
    reached(item, run = emptyRecord) {
        return this.conditions.get(item.id)?.isMet({ ...this.records, run }) ?? false;
    }
    /** 기록으로 얻은 것들. 저장이 없던 때에 얻은 것은 옷장에서 본 목록으로 되찾는다. */
    get earned() {
        return [...new Set([...this.storage.get(EARNED, []), ...this.storage.get(SEEN, [])])];
    }
    get bought() {
        return this.storage.get(BOUGHT, []);
    }
    get wornIds() {
        return this.storage.get(WORN, {});
    }
}
