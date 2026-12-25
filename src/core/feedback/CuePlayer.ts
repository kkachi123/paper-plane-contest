import type { IAudio } from '../audio/IAudio.js';
import type { IHaptics } from '../haptics/Haptics.js';

/** 신호 하나: 소리와 진동(ms). */
export interface Cue {
  sound?: string;
  buzz?: readonly number[];
}

/** 순간 이름과 신호를 이어 놓은 표를 보고 소리와 진동을 낸다. 부르는 쪽은 순간의 이름만 안다. */
export class CuePlayer<M extends string> {
  constructor(
    private readonly cues: Readonly<Record<M, Cue>>,
    private readonly audio: IAudio,
    private readonly haptics: IHaptics,
  ) {}

  play(moment: M): void {
    const { sound, buzz } = this.cues[moment];
    if (sound) this.audio.play(sound);
    if (buzz) this.haptics.buzz(buzz);
  }
}
