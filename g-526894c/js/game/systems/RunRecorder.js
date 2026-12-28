/** 한 판의 이벤트를 듣고 보스마다 걸린 시간과 맞은 횟수를 적는다. 무엇을 얻는지는 모른다. */
export class RunRecorder {
    constructor(events, log) {
        this.bosses = [];
        /** 이번 판에 맞은 횟수. 방패나 무적으로 막은 것은 세지 않는다 */
        this.hits = 0;
        /** 지금 보스가 나타났을 때까지 맞은 횟수 */
        this.hitsBefore = 0;
        events.on('playerHit', () => this.hits++);
        events.on('bossArrived', () => (this.hitsBefore = this.hits));
        events.on('bossDefeated', () => this.bosses.push({ sec: log.time, hits: this.hits, fightHits: this.hits - this.hitsBefore }));
    }
    get record() {
        return { bosses: [...this.bosses] };
    }
}
