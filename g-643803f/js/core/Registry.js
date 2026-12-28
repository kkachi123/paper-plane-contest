/**
 * 문자열 id로 항목을 등록하고 찾는 범용 레지스트리.
 * 새 항목은 register()로 추가만 하면 되고, 사용하는 쪽 코드는 바뀌지 않는다(OCP).
 */
export class Registry {
    constructor(kind) {
        this.kind = kind;
        this.items = new Map();
    }
    register(id, item) {
        if (this.items.has(id))
            throw new Error(`${this.kind} '${id}' is already registered`);
        this.items.set(id, item);
        return this;
    }
    get(id) {
        const item = this.items.get(id);
        if (item === undefined)
            throw new Error(`Unknown ${this.kind}: '${id}'`);
        return item;
    }
    has(id) {
        return this.items.has(id);
    }
    ids() {
        return [...this.items.keys()];
    }
}
