const KEY = 'career';
/** 다른 보스로 바뀐 보스. 예전 id로 센 기록을 새 보스가 이어받는다 */
const RENAMED = { pigeonKing: 'vaultBoss' };
/** 지금까지의 모든 판을 더한 기록. "내 기록" 창이 보여 준다. */
export class Career {
    constructor(storage) {
        this.storage = storage;
    }
    get data() {
        const saved = this.storage.get(KEY, { runs: 0, meters: 0, bosses: {} });
        const bosses = {};
        for (const [id, times] of Object.entries(saved.bosses)) {
            const now = RENAMED[id] ?? id;
            bosses[now] = (bosses[now] ?? 0) + times;
        }
        return { ...saved, bosses };
    }
    get isEmpty() {
        return this.data.runs === 0;
    }
    /** 지금까지 쓰러뜨린 보스를 모두 더한 수 */
    get bossKills() {
        return Object.values(this.data.bosses).reduce((a, b) => a + b, 0);
    }
    add(meters, bosses) {
        const d = this.data;
        const counts = { ...d.bosses };
        for (const id of bosses)
            counts[id] = (counts[id] ?? 0) + 1;
        this.storage.set(KEY, { runs: d.runs + 1, meters: d.meters + meters, bosses: counts });
    }
}
