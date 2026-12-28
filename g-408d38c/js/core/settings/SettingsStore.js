import { clamp } from '../math.js';
const KEY = 'settings';
/** 플레이어가 고른 환경설정을 저장하고, 값을 쓰는 곳에 바로 반영한다. */
export class SettingsStore {
    constructor(defs, storage) {
        this.defs = defs;
        this.storage = storage;
        this.base = new Map();
        this.chosen = new Map();
        this.listeners = [];
        const saved = storage.get(KEY, {});
        for (const d of defs) {
            this.base.set(d.id, Number(d.target[d.key]));
            const v = saved[d.id];
            this.apply(d, typeof v === 'number' && Number.isInteger(v) ? v : d.initial);
        }
    }
    /** 지금 고른 칸(0부터). */
    step(def) {
        return this.chosen.get(def.id) ?? def.initial;
    }
    /** 한 칸 옮긴다. 끝이면 그대로 둔다. */
    shift(def, by) {
        this.apply(def, this.step(def) + by);
        this.storage.set(KEY, Object.fromEntries(this.chosen));
        for (const fn of this.listeners)
            fn();
    }
    /** 값이 바뀔 때마다 부른다. 매 프레임 값을 읽지 않는 쪽에서 쓴다. */
    onChange(fn) {
        this.listeners.push(fn);
    }
    apply(def, step) {
        const at = clamp(step, 0, def.steps.length - 1);
        this.chosen.set(def.id, at);
        def.target[def.key] = (this.base.get(def.id) ?? 0) * def.steps[at];
    }
}
