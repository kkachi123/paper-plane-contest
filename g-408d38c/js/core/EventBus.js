/**
 * 타입이 지정된 이벤트 버스. 시스템끼리 서로를 직접 알지 않고 알림만 주고받는다.
 * Events 예: { enemyKilled: { score: number } }
 */
export class EventBus {
    constructor() {
        this.handlers = new Map();
    }
    on(type, handler) {
        let set = this.handlers.get(type);
        if (!set) {
            set = new Set();
            this.handlers.set(type, set);
        }
        set.add(handler);
        return () => set?.delete(handler);
    }
    emit(type, payload) {
        this.handlers.get(type)?.forEach((h) => h(payload));
    }
    clear() {
        this.handlers.clear();
    }
}
