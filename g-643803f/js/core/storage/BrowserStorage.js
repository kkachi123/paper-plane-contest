/** 두 번째로 적어 두는 사본의 키 꼬리말 */
const COPY = ':copy';
/**
 * localStorage 구현. 사생활 보호 모드 등으로 쓸 수 없으면 메모리에만 저장한다.
 * 키에는 게임별 접두사를 붙여 다른 게임과 섞이지 않게 한다.
 * 값마다 사본을 하나 더 두고, 원본이 깨졌거나 사라졌으면 사본으로 되살린다.
 */
export class BrowserStorage {
    constructor(prefix) {
        this.prefix = prefix;
        this.memory = new Map();
        this.backUp();
    }
    get(key, fallback) {
        const own = this.prefix + key;
        const main = this.parse(own, fallback);
        if (main)
            return main.value;
        const copy = this.parse(own + COPY, fallback);
        if (!copy)
            return fallback;
        this.write(own, JSON.stringify(copy.value));
        return copy.value;
    }
    set(key, value) {
        const raw = JSON.stringify(value);
        this.write(this.prefix + key, raw);
        this.write(this.prefix + key + COPY, raw);
    }
    remove(key) {
        for (const k of [this.prefix + key, this.prefix + key + COPY]) {
            this.memory.delete(k);
            try {
                localStorage.removeItem(k);
            }
            catch {
                /* 무시 */
            }
        }
    }
    /** 이 접두사로 저장한 것들의 이름. 사본은 세지 않는다. */
    keys() {
        let stored = [];
        try {
            stored = Object.keys(localStorage);
        }
        catch {
            /* 저장소를 쓸 수 없는 환경: 메모리에 둔 것만 센다 */
        }
        const mine = [...stored, ...this.memory.keys()].filter((k) => k.startsWith(this.prefix) && !k.endsWith(COPY));
        return [...new Set(mine)].map((k) => k.slice(this.prefix.length));
    }
    /** 이 접두사로 저장한 것을 사본까지 모두 지운다. */
    clear() {
        this.memory.clear();
        try {
            for (const k of Object.keys(localStorage))
                if (k.startsWith(this.prefix))
                    localStorage.removeItem(k);
        }
        catch {
            /* 저장소를 쓸 수 없는 환경: 지울 것도 없다 */
        }
    }
    /** 사본 없이 저장된 예전 값에 사본을 만들어 준다. */
    backUp() {
        try {
            const mine = Object.keys(localStorage).filter((k) => k.startsWith(this.prefix) && !k.endsWith(COPY));
            for (const k of mine) {
                const raw = localStorage.getItem(k);
                if (raw !== null && localStorage.getItem(k + COPY) === null && readable(raw))
                    this.write(k + COPY, raw);
            }
        }
        catch {
            /* 저장소를 쓸 수 없는 환경: 사본 없이 진행 */
        }
    }
    /** 읽을 수 있고 기본값과 같은 종류일 때만 값으로 친다. 기본값이 null이면 종류를 따지지 않는다. */
    parse(fullKey, fallback) {
        const raw = this.read(fullKey);
        if (raw === null)
            return null;
        try {
            const value = JSON.parse(raw);
            return fallback === null || kind(value) === kind(fallback) ? { value: value } : null;
        }
        catch {
            return null;
        }
    }
    write(fullKey, raw) {
        this.memory.set(fullKey, raw);
        try {
            localStorage.setItem(fullKey, raw);
        }
        catch {
            /* 저장할 수 없는 환경: 메모리 값만 유지 */
        }
    }
    read(fullKey) {
        try {
            const v = localStorage.getItem(fullKey);
            if (v !== null)
                return v;
        }
        catch {
            /* 무시 */
        }
        return this.memory.get(fullKey) ?? null;
    }
}
const kind = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);
const readable = (raw) => {
    try {
        JSON.parse(raw);
        return true;
    }
    catch {
        return false;
    }
};
