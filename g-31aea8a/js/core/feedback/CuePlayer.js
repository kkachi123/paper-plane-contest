/** 순간 이름과 신호를 이어 놓은 표를 보고 소리와 진동을 낸다. 부르는 쪽은 순간의 이름만 안다. */
export class CuePlayer {
    constructor(cues, audio, haptics) {
        this.cues = cues;
        this.audio = audio;
        this.haptics = haptics;
    }
    play(moment) {
        const { sound, buzz } = this.cues[moment];
        if (sound)
            this.audio.play(sound);
        if (buzz)
            this.haptics.buzz(buzz);
    }
}
