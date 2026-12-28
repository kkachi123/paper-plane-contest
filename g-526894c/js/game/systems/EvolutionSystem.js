/** 레벨에 따라 비행기에 부품을 덧붙이고, 부품마다 탄 피해를 올린다. 스킬 카드에 가리지 않게, 카드를 고르고 다시 날기 시작할 때 붙인다. */
export class EvolutionSystem {
    constructor(events, def, stats) {
        this.events = events;
        this.def = def;
        this.stats = stats;
        this.count = 0;
        this.level = 1;
        events.on('levelUp', ({ level }) => (this.level = level));
    }
    /** 지금까지 붙은 부품 수 */
    get parts() {
        return this.count;
    }
    update() {
        const next = Math.min(this.def.parts.length, Math.floor(this.level / this.def.everyLevels));
        if (next <= this.count)
            return;
        this.stats.damageMul += this.def.damagePerPart * (next - this.count);
        this.count = next;
        this.events.emit('planeEvolved', { parts: next });
    }
}
