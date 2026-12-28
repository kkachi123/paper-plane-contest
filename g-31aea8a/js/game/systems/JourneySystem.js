import { biomes, scenery as cfg } from '../../config/scenery.js';
/** 날아간 거리로 지금 풍경과 출연표를 알아내고, 새 풍경에 들어서면 알린다. */
export class JourneySystem {
    constructor(events, scenery, encounters) {
        this.events = events;
        this.scenery = scenery;
        this.encounters = encounters;
        /** 출발부터 센 풍경 번호 */
        this.section = 0;
    }
    /** section번째 풍경. 생략하면 지금 풍경 */
    biome(section = this.section) {
        return biomes[section % biomes.length];
    }
    nextBiome() {
        return this.biome(this.section + 1);
    }
    /** section번째 풍경의 출연표. 생략하면 지금 풍경 */
    encounter(section = this.section) {
        const { id } = this.biome(section);
        const found = this.encounters[id];
        if (!found)
            throw new Error(`Missing encounter: '${id}'`);
        return found;
    }
    /** section번째 풍경의 끝(다음 풍경으로 섞이기 직전) 거리(px). */
    gate(section) {
        return (section + 1) * cfg.biomeLength - cfg.blend;
    }
    /** 지금까지 지나온 풍경 수 */
    get passed() {
        return this.section;
    }
    update(distance) {
        const now = this.scenery.section(distance);
        if (now === this.section)
            return;
        this.section = now;
        this.events.emit('biomeEntered', { name: this.biome().name, home: now % biomes.length === 0 });
    }
}
