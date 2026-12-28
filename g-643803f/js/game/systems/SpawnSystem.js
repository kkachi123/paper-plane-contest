import { lerp } from '../../core/math.js';
/** 시간 구간(SpawnPhase) 표로 역할을 고르고, 지금 풍경의 출연표에서 그 역할의 적을 세운다. 체력은 지나온 맵의 수가 정한다. */
export class SpawnSystem {
    constructor(def, factory, world, elites, 
    /** 지금 풍경에서 역할을 맡은 적 id */
    cast, 
    /** 지금 바퀴의 거센 정도 */
    heat, 
    /** 지금까지 지나온 맵의 수 */
    passed, random = Math.random) {
        this.def = def;
        this.factory = factory;
        this.world = world;
        this.elites = elites;
        this.cast = cast;
        this.heat = heat;
        this.passed = passed;
        this.random = random;
        this.timer = 0;
        this.eliteTimer = 0;
        /** 시작 목록(opening)에서 지금까지 내보낸 수 */
        this.opened = 0;
        this.elapsed = 0;
    }
    update(dt, elapsed) {
        this.elapsed = elapsed;
        const phase = this.phase(elapsed);
        const diff = this.difficulty(phase);
        this.timer -= dt;
        if (this.timer <= 0) {
            this.timer += phase.interval * this.def.intervalScale;
            const role = this.def.opening[this.opened++] ?? this.pickWeighted(this.openWeights(phase));
            if (role)
                this.spawn(role, diff);
        }
        if (phase.eliteEverySec > 0 && phase.elites.length > 0) {
            this.eliteTimer = Math.min(this.eliteTimer + dt, phase.eliteEverySec);
            // 엘리트는 구간 상한과 상관없이 나오고, 전체 상한까지 꽉 찼을 때만 자리가 날 때까지 미룬다
            if (this.eliteTimer >= phase.eliteEverySec && this.holders().length < this.def.maxHolders) {
                this.eliteTimer = 0;
                const role = phase.elites[Math.floor(this.random() * phase.elites.length)];
                this.spawn(role, diff, this.elites[role]);
            }
        }
    }
    /** 머물지 않는 적 하나를 speedMul배 빠르게 더 보낸다. 빠르게 지나가느라 못 만난 적을 채우는 데 쓴다. */
    rush(speedMul) {
        const role = this.passerby();
        if (role)
            this.spawn(role, this.hurried(speedMul));
    }
    /** 머물지 않는 적 한 종류로 떼를 세운다. spots는 떼의 앞 가운데에서 잰 자리, centerX는 적의 반경에 맞춰 떼의 가운데를 정한다. */
    squad(spots, drill, speedMul, centerX) {
        const role = this.passerby();
        if (!role)
            return [];
        const id = this.cast()[role];
        const x = centerX(this.factory.resolveEnemy(id).radius);
        return spots.map((s) => {
            const e = this.factory.createEnemy(id, x + s.x, this.hurried(speedMul), this.world.player, { drill });
            e.y += s.y;
            this.world.addEnemy(e);
            return e;
        });
    }
    /** 지금 구간에서 적이 나오는 간격(초) */
    get interval() {
        return this.phase(this.elapsed).interval * this.def.intervalScale;
    }
    phase(elapsed) {
        let current = this.def.phases[0];
        for (const p of this.def.phases)
            if (p.fromSec <= elapsed)
                current = p;
        return current;
    }
    difficulty(phase) {
        const { table, beyond } = this.def.hpByMap;
        const last = table.length - 1;
        const map = this.passed();
        const hpMul = table[Math.min(map, last)] * beyond ** Math.max(0, map - last) * this.def.hpScale;
        return { hpMul, speedMul: phase.speedMul * this.def.speedScale, heat: this.heat() };
    }
    /** 머물지 않고 지나가는 적의 역할 하나 */
    passerby() {
        const cast = this.cast();
        const all = Object.entries(this.phase(this.elapsed).weights);
        return this.pickWeighted(all.filter(([r]) => !this.factory.resolveEnemy(cast[r]).holds));
    }
    hurried(speedMul) {
        const diff = this.difficulty(this.phase(this.elapsed));
        return { ...diff, speedMul: diff.speedMul * speedMul };
    }
    /** 위쪽에 머무는 적(쏘는 적, 엘리트). */
    holders() {
        return this.world.enemies.filter((e) => e.alive && e.def.holds);
    }
    hasRoom(phase) {
        return this.holders().length < Math.min(phase.maxHolders, this.def.maxHolders);
    }
    /** 머무는 적이 꽉 찼으면 그런 적은 뽑기에서 뺀다. */
    openWeights(phase) {
        const all = Object.entries(phase.weights);
        if (this.hasRoom(phase))
            return all;
        const cast = this.cast();
        return all.filter(([role]) => !this.factory.resolveEnemy(cast[role]).holds);
    }
    spawn(role, diff, elite) {
        const id = this.cast()[role];
        const def = this.factory.resolveEnemy(id, elite);
        const pad = this.def.edgePadding + def.radius + (def.moveParams.amplitude ?? 0) + (def.moveParams.sway ?? 0);
        const roll = () => lerp(pad, this.world.bounds.width - pad, this.random());
        const x = def.holds ? this.apart(roll) : roll();
        this.world.addEnemy(this.factory.createEnemy(id, x, diff, this.world.player, { elite }));
    }
    /** 이미 머무는 적들과 가장 멀리 떨어진 자리를 고른다. */
    apart(roll) {
        const taken = this.holders().map((e) => e.x);
        const room = (x) => Math.min(...taken.map((t) => Math.abs(t - x)));
        const spots = Array.from({ length: this.def.spreadTries }, roll);
        return spots.reduce((best, x) => (room(x) > room(best) ? x : best));
    }
    pickWeighted(entries) {
        const total = entries.reduce((s, [, w]) => s + w, 0);
        let roll = this.random() * total;
        for (const [role, w] of entries) {
            roll -= w;
            if (roll <= 0)
                return role;
        }
        return entries[entries.length - 1]?.[0] ?? null;
    }
}
