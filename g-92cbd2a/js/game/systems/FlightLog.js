/** 이번 비행의 기록: 시간, 날아간 거리, 처치 수. */
export class FlightLog {
    constructor(events, def) {
        this.def = def;
        this.time = 0;
        this.kills = 0;
        /** 날아간 거리(px) */
        this.distance = 0;
        this.off = events.on('enemyKilled', () => this.kills++);
    }
    get meters() {
        return Math.floor(this.distance / this.def.pxPerMeter);
    }
    /** 이 속도 비율일 때의 초속(m) */
    speed(power) {
        return (this.def.flySpeed * power) / this.def.pxPerMeter;
    }
    /** 앞으로 나아간다. power는 속도 비율(레벨과 질주로 커지고, 보스 앞과 추락 때 작아진다). */
    advance(dt, power = 1) {
        this.distance += this.def.flySpeed * power * dt;
    }
    tick(dt) {
        this.time += dt;
    }
    dispose() {
        this.off();
    }
}
