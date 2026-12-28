/** 종이 방패: 맞는 순간 한 번 대신 막아 주고 사라진다. */
export class ShieldItem {
    constructor(ctx) {
        this.ctx = ctx;
        this.spent = false;
    }
    start() {
        this.spent = false;
        const { player } = this.ctx.world;
        player.health.guard = () => {
            this.spent = true;
            this.ctx.events.emit('guarded', { x: player.x, y: player.y });
        };
    }
    end() {
        this.ctx.world.player.health.guard = null;
    }
}
