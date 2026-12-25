import type { SoundConfig, SoundLayer } from '../core/audio/IAudio.js';
import type { HapticsConfig } from '../core/haptics/Haptics.js';

/** 음을 차례로 울리는 가락. */
const tune = (wave: SoundLayer['wave'], gain: number, step: number, sec: number, notes: number[]): SoundLayer[] =>
  notes.map((from, i) => ({ wave, from, sec, gain, at: i * step }));

export const haptics: HapticsConfig = { strength: 1 };

/** 효과음 목록. 침대에서 이어폰 없이 들어도 거슬리지 않게, 자주 나는 소리일수록 작고 짧게 둔다. */
export const sound: SoundConfig = {
  volume: 0.6,
  sounds: {
    launch: { layers: [{ wave: 'noise', from: 500, to: 2600, sec: 0.45, gain: 0.5 }, { wave: 'triangle', from: 280, to: 760, sec: 0.35, gain: 0.25 }] },
    hit: { minGapSec: 0.06, layers: [{ wave: 'triangle', from: 520, to: 300, sec: 0.05, gain: 0.12 }, { wave: 'noise', from: 3000, sec: 0.03, gain: 0.12 }] },
    kill: { minGapSec: 0.05, layers: [{ wave: 'triangle', from: 420, to: 130, sec: 0.14, gain: 0.35 }, { wave: 'noise', from: 1400, to: 500, sec: 0.12, gain: 0.4 }] },
    eliteKill: { layers: [{ wave: 'sine', from: 170, to: 45, sec: 0.4, gain: 0.8 }, { wave: 'noise', from: 1500, to: 200, sec: 0.35, gain: 0.7 }, ...tune('triangle', 0.22, 0.07, 0.2, [660, 880, 1320])] },
    bossWarn: { layers: [...tune('sawtooth', 0.16, 0.34, 0.28, [220, 165, 220, 165])] },
    bossKill: { layers: [{ wave: 'sine', from: 130, to: 30, sec: 1.1, gain: 1 }, { wave: 'noise', from: 2000, to: 120, sec: 1, gain: 0.9 }, { wave: 'noise', from: 900, to: 150, sec: 0.6, gain: 0.7, at: 0.25 }, ...tune('triangle', 0.3, 0.11, 0.34, [523, 659, 784, 1047, 1319]).map((l) => ({ ...l, at: (l.at ?? 0) + 0.35 }))] },
    hurt: { layers: [{ wave: 'square', from: 240, to: 80, sec: 0.2, gain: 0.25 }, { wave: 'noise', from: 700, to: 250, sec: 0.2, gain: 0.7 }] },
    crash: { layers: [{ wave: 'sawtooth', from: 520, to: 70, sec: 1.1, gain: 0.2 }, { wave: 'noise', from: 900, to: 150, sec: 0.9, gain: 0.5 }] },
    levelUp: { layers: tune('triangle', 0.3, 0.07, 0.22, [523, 659, 784, 1047]) },
    evolve: { layers: tune('triangle', 0.3, 0.09, 0.3, [392, 523, 659, 784, 1047, 1319]) },
    pick: { layers: tune('sine', 0.4, 0.08, 0.16, [784, 1175]) },
    arrive: { layers: tune('sine', 0.28, 0.12, 0.3, [659, 988]) },
    buy: { layers: tune('square', 0.12, 0.07, 0.18, [988, 1319, 1568]) },
    deny: { layers: tune('square', 0.12, 0.1, 0.1, [196, 165]) },
    finish: { layers: tune('triangle', 0.28, 0.13, 0.34, [523, 659, 784, 1047]) },
  },
};
