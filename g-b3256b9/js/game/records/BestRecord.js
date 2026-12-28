const KEY = 'bestMeters';
const SEC = 'bestSec';
/** 최고 거리(m)와 그 거리를 나는 데 걸린 시간의 저장과 비교. */
export class BestRecord {
    constructor(storage) {
        this.storage = storage;
    }
    get value() {
        return this.storage.get(KEY, 0);
    }
    /** 최고 거리를 나는 데 걸린 비행 시간(초). 시간을 적기 전에 세운 기록이면 0 */
    get sec() {
        return this.storage.get(SEC, 0);
    }
    /** 새 기록이면 저장하고 true. */
    submit(meters, sec) {
        if (meters <= this.value)
            return false;
        this.storage.set(KEY, meters);
        this.storage.set(SEC, sec);
        return true;
    }
}
