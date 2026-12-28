const KEY = 'gold';
/** 판이 끝나도 남는 골드. */
export class Wallet {
    constructor(storage) {
        this.storage = storage;
    }
    get gold() {
        return this.storage.get(KEY, 0);
    }
    add(amount) {
        this.storage.set(KEY, this.gold + amount);
    }
    /** 모자라면 쓰지 않고 false. */
    spend(amount) {
        if (this.gold < amount)
            return false;
        this.add(-amount);
        return true;
    }
    clear() {
        this.storage.remove(KEY);
    }
}
