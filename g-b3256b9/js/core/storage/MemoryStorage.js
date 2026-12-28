/** 메모리에만 두는 저장소. 저장해 둔 덩어리의 내용을 들여다볼 때 쓴다. */
export class MemoryStorage {
    constructor(values = {}) {
        this.values = values;
    }
    get(key, fallback) {
        return key in this.values ? this.values[key] : fallback;
    }
    set(key, value) {
        this.values[key] = value;
    }
    remove(key) {
        delete this.values[key];
    }
}
