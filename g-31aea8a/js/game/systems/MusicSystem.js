/** 판의 흐름에 맞춰 배경음을 고른다: 풍경의 곡 → 보스전 → 다음 풍경의 곡, 추락하면 멈춤. */
export class MusicSystem {
    constructor(events, journey, music, def) {
        this.journey = journey;
        this.music = music;
        this.def = def;
        music.play(journey.biome().music);
        music.prepare(def.boss);
        events.on('bossWarned', () => this.bossComes());
        events.on('bossDefeated', () => music.play(journey.nextBiome().music, def.nextDelaySec));
        events.on('playerDied', () => music.play(null));
    }
    /** 보스와 싸우는 동안 다음 풍경의 곡을 만들어 둔다. */
    bossComes() {
        this.music.play(this.def.boss, this.def.bossDelaySec);
        this.music.prepare(this.journey.nextBiome().music);
    }
}
