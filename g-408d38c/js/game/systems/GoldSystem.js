/** 이번 판에서 처치로 번 골드를 센다. 1이 안 되는 나머지는 다음 처치에 얹는다. */
export class GoldSystem {
    constructor(events, stats, def) {
        this.stats = stats;
        this.def = def;
        this.total = 0;
        this.rest = 0;
        events.on('enemyKilled', ({ enemy }) => {
            this.rest += enemy.def.gold * this.stats.goldMul * this.def.scale;
            const amount = Math.floor(this.rest);
            if (amount <= 0)
                return;
            this.rest -= amount;
            this.total += amount;
            events.emit('goldGained', { amount, x: enemy.x, y: enemy.y });
        });
    }
}
