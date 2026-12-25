type Handler<T> = (payload: T) => void;

/**
 * 타입이 지정된 이벤트 버스. 시스템끼리 서로를 직접 알지 않고 알림만 주고받는다.
 * Events 예: { enemyKilled: { score: number } }
 */
export class EventBus<Events extends object> {
  private readonly handlers = new Map<keyof Events, Set<Handler<never>>>();

  on<K extends keyof Events>(type: K, handler: Handler<Events[K]>): () => void {
    let set = this.handlers.get(type);
    if (!set) {
      set = new Set();
      this.handlers.set(type, set);
    }
    set.add(handler as Handler<never>);
    return () => set?.delete(handler as Handler<never>);
  }

  emit<K extends keyof Events>(type: K, payload: Events[K]): void {
    this.handlers.get(type)?.forEach((h) => (h as Handler<Events[K]>)(payload));
  }

  clear(): void {
    this.handlers.clear();
  }
}
