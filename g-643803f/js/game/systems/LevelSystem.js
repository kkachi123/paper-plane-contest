/** 처치 경험치를 모아 레벨을 올리고, 아직 고르지 않은 레벨업 수를 센다. */
export class LevelSystem {
    constructor(events, def, stats, 
    /** 지금 나는 빠르기에 따라 경험치에 곱하는 값 */
    swift) {
        this.events = events;
        this.def = def;
        this.stats = stats;
        this.swift = swift;
        this.level = 1;
        this.xp = 0;
        this.pending = 0;
        this.off = events.on('enemyKilled', ({ enemy }) => this.gain(enemy.def.xp * this.stats.xpMul * this.swift()));
    }
    /** 다음 레벨까지 필요한 경험치. */
    get need() {
        return this.def.firstXp + this.def.stepXp * (this.level - 1);
    }
    /** 0~1 진행도(HUD 막대). */
    get progress() {
        return Math.min(1, this.xp / this.need);
    }
    gain(amount) {
        this.xp += amount;
        while (this.xp >= this.need) {
            this.xp -= this.need;
            this.level++;
            this.pending++;
            this.events.emit('levelUp', { level: this.level });
        }
    }
    /** 레벨과 상관없이 스킬을 고를 차례를 더 준다. */
    grantPicks(count) {
        this.pending += count;
    }
    /** 고를 차례가 남았으면 하나 꺼내고 true. */
    takePending() {
        if (this.pending <= 0)
            return false;
        this.pending--;
        return true;
    }
    dispose() {
        this.off();
    }
}
