import { lerp } from '../../core/math.js';
import { formationOf } from '../squads/formations.js';
/**
 * 빠를수록 적을 더 많이 모아 떼로 내보낸다. 빨리 날아도 하늘이 비지 않는다.
 * 한 떼를 하나도 놓치지 않고 잡으면 알린다.
 */
export class SquadSystem {
    constructor(events, def, spawner, width, random = Math.random) {
        this.events = events;
        this.def = def;
        this.spawner = spawner;
        this.width = width;
        this.random = random;
        this.squads = [];
        /** 아직 내보내지 않은 적의 수 */
        this.owed = 0;
        events.on('enemyKilled', ({ enemy }) => this.fell(enemy));
    }
    /** fill은 지금 기세(0~1). */
    update(dt, fill) {
        const { size, speedMul, maxAlive, extra } = this.def;
        this.squads = this.squads.filter((s) => s.members.some((e) => e.alive));
        const count = Math.round(lerp(size.min, size.max, fill));
        this.owed = Math.min(count, this.owed + (dt / this.spawner.interval) * extra * fill);
        if (this.owed < count || this.alive + count > maxAlive)
            return;
        this.owed = 0;
        this.send(count, lerp(speedMul.min, speedMul.max, fill));
    }
    /** 떼 하나를 내보낸다. shape를 주지 않으면 비중대로 뽑는다. */
    send(count, speedMul, shape = this.pick()) {
        const spots = formationOf(shape.kind)(count, shape.params);
        const reach = Math.max(...spots.map((s) => Math.abs(s.x))) + (shape.drill.moveParams.sway ?? 0);
        const members = this.spawner.squad(spots, shape.drill, speedMul, (radius) => {
            const pad = Math.min(this.width / 2, reach + radius + this.def.edge);
            return lerp(pad, this.width - pad, this.random());
        });
        if (members.length > 0)
            this.squads.push({ size: members.length, slain: 0, members });
    }
    get alive() {
        return this.squads.reduce((sum, s) => sum + s.members.filter((e) => e.alive).length, 0);
    }
    fell(enemy) {
        const squad = this.squads.find((s) => s.members.includes(enemy));
        if (squad && ++squad.slain === squad.size)
            this.events.emit('squadSwept', { x: enemy.x, y: enemy.y, size: squad.size });
    }
    pick() {
        const { shapes } = this.def;
        let roll = this.random() * shapes.reduce((sum, s) => sum + s.weight, 0);
        return shapes.find((s) => (roll -= s.weight) <= 0) ?? shapes[0];
    }
}
