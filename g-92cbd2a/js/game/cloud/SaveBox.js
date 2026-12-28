const TOUCHED = 'touched';
/** 저장소를 감싸, 서버에 올릴 것만 한 덩어리로 묶거나 풀고, 바뀌면 알린다. 게임의 다른 곳은 보통 저장소로 안다. */
export class SaveBox {
    constructor(inner, def) {
        this.inner = inner;
        this.def = def;
        /** 올릴 것이 바뀔 때마다 부른다 */
        this.onChange = () => { };
        this.closed = false;
    }
    get(key, fallback) {
        return this.inner.get(key, fallback);
    }
    set(key, value) {
        if (this.closed)
            return;
        const goes = this.goes(key);
        const same = goes && JSON.stringify(this.inner.get(key, null)) === JSON.stringify(value);
        if (same)
            return;
        this.inner.set(key, value);
        if (!goes)
            return;
        this.inner.set(TOUCHED, Date.now());
        this.onChange();
    }
    remove(key) {
        if (!this.closed)
            this.inner.remove(key);
    }
    /** 마지막으로 바뀐 때(ms). 모르면 0 */
    get touchedAt() {
        return this.inner.get(TOUCHED, 0);
    }
    /** 서버에 올릴 것을 한 덩어리로 묶는다. 내용이 같으면 글자도 같다. */
    pack() {
        const keys = this.inner.keys().filter((k) => this.goes(k));
        return JSON.stringify(Object.fromEntries(keys.sort().map((k) => [k, this.inner.get(k, null)])));
    }
    /** 묶어 둔 것으로 통째로 바꾼다. */
    unpack(data) {
        const all = JSON.parse(data);
        for (const k of this.inner.keys())
            if (this.goes(k))
                this.inner.remove(k);
        for (const [k, v] of Object.entries(all))
            if (this.goes(k))
                this.inner.set(k, v);
    }
    /** 처음 설치한 것처럼 비운다. */
    wipe() {
        for (const k of this.inner.keys())
            if (!this.def.stays.includes(k))
                this.inner.remove(k);
    }
    /** 통째로 바꾼 뒤에는 게임을 다시 연다. 그때까지 옛 게임이 덮어쓰지 못하게 닫는다. */
    close() {
        this.closed = true;
    }
    goes(key) {
        return !this.def.deviceOnly.includes(key);
    }
}
