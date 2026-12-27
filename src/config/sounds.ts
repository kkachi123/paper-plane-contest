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
    item: { layers: [{ wave: 'noise', from: 3600, to: 1400, sec: 0.06, gain: 0.5 }, ...tune('triangle', 0.3, 0.06, 0.16, [784, 1047, 1568])] },
    dexAdded: { layers: [{ wave: 'noise', from: 900, to: 2600, sec: 0.08, gain: 0.25 }, ...tune('sine', 0.26, 0.09, 0.2, [1047, 1319, 1568])] },
    sweep: { minGapSec: 0.4, layers: [{ wave: 'noise', from: 1800, to: 4600, sec: 0.12, gain: 0.3 }, ...tune('triangle', 0.24, 0.05, 0.14, [659, 880, 1319])] },
    momentumUp: { layers: [{ wave: 'noise', from: 400, to: 3000, sec: 0.4, gain: 0.4 }, ...tune('triangle', 0.24, 0.06, 0.16, [523, 784])] },
    momentumLost: { layers: [{ wave: 'triangle', from: 620, to: 130, sec: 0.45, gain: 0.26 }, { wave: 'noise', from: 2200, to: 200, sec: 0.4, gain: 0.3 }] },
    surge: { layers: [{ wave: 'noise', from: 300, to: 3400, sec: 0.9, gain: 0.6 }, { wave: 'sawtooth', from: 110, to: 330, sec: 0.8, gain: 0.14 }, { wave: 'sine', from: 150, to: 50, sec: 0.35, gain: 0.8 }] },
    guard: { layers: [{ wave: 'triangle', from: 1400, to: 700, sec: 0.2, gain: 0.32 }, { wave: 'noise', from: 4200, to: 1600, sec: 0.18, gain: 0.5 }, { wave: 'sine', from: 260, to: 120, sec: 0.2, gain: 0.5 }] },
    firework: { layers: [0, 0.09, 0.2, 0.3, 0.42].flatMap((at, i): SoundLayer[] => [{ wave: 'noise', from: 2400 - i * 200, to: 400, sec: 0.26, gain: 0.5, at }, { wave: 'sine', from: 190 - i * 12, to: 60, sec: 0.2, gain: 0.55, at }]) },
    zap: { layers: [{ wave: 'noise', from: 5200, to: 900, sec: 0.1, gain: 0.28 }, { wave: 'sawtooth', from: 1500, to: 240, sec: 0.08, gain: 0.07 }] },
    shatter: { layers: [{ wave: 'noise', from: 6200, to: 2600, sec: 0.09, gain: 0.3 }, { wave: 'triangle', from: 2300, to: 1500, sec: 0.08, gain: 0.12 }] },
    splash: { layers: [{ wave: 'noise', from: 1500, to: 420, sec: 0.16, gain: 0.4 }, { wave: 'sine', from: 520, to: 180, sec: 0.12, gain: 0.25 }] },
    drip: { minGapSec: 0.12, layers: [{ wave: 'sine', from: 1500, to: 760, sec: 0.06, gain: 0.16 }, { wave: 'noise', from: 3400, to: 1800, sec: 0.05, gain: 0.12 }] },
    swing: { layers: [{ wave: 'noise', from: 900, to: 3600, sec: 0.13, gain: 0.26 }] },
    ultimate: { layers: [{ wave: 'noise', from: 300, to: 3400, sec: 0.5, gain: 0.5 }, { wave: 'sine', from: 170, to: 46, sec: 0.5, gain: 0.9 }, ...tune('triangle', 0.3, 0.07, 0.24, [523, 784, 1047])] },
    revive: { layers: [{ wave: 'noise', from: 260, to: 2800, sec: 0.7, gain: 0.5 }, ...tune('triangle', 0.32, 0.1, 0.34, [392, 523, 659, 1047, 1568])] },
    deny: { layers: tune('square', 0.12, 0.1, 0.1, [196, 165]) },
    // 화면을 만질 때: 종이를 톡 건드리고, 넘기고, 접는 소리
    tap: { layers: [{ wave: 'triangle', from: 620, to: 820, sec: 0.06, gain: 0.28 }, { wave: 'noise', from: 2600, sec: 0.025, gain: 0.25 }] },
    start: { layers: [{ wave: 'noise', from: 900, to: 3200, sec: 0.18, gain: 0.35 }, ...tune('triangle', 0.3, 0.06, 0.16, [523, 784, 1047])] },
    open: { layers: [{ wave: 'noise', from: 900, to: 2600, sec: 0.13, gain: 0.4 }, { wave: 'triangle', from: 440, to: 700, sec: 0.12, gain: 0.22 }] },
    close: { layers: [{ wave: 'noise', from: 2400, to: 800, sec: 0.12, gain: 0.35 }, { wave: 'triangle', from: 660, to: 420, sec: 0.1, gain: 0.22 }] },
    step: { layers: [{ wave: 'triangle', from: 880, sec: 0.07, gain: 0.32 }] },
    switchOn: { layers: tune('triangle', 0.3, 0.055, 0.09, [659, 988]) },
    switchOff: { layers: tune('triangle', 0.26, 0.055, 0.09, [659, 440]) },
    warn: { layers: tune('triangle', 0.3, 0.1, 0.13, [440, 349]) },
    cards: { layers: [0, 0.07, 0.14].flatMap((at, i): SoundLayer[] => [{ wave: 'noise', from: 1500 + i * 500, to: 3200, sec: 0.07, gain: 0.4, at: at + 0.12 }, { wave: 'triangle', from: 520 + i * 130, sec: 0.06, gain: 0.14, at: at + 0.12 }]) },
    count: { layers: [{ wave: 'triangle', from: 587, sec: 0.14, gain: 0.34 }, { wave: 'sine', from: 1174, sec: 0.08, gain: 0.12 }] },
    resume: { layers: [{ wave: 'triangle', from: 1175, sec: 0.28, gain: 0.32 }, { wave: 'noise', from: 800, to: 3000, sec: 0.22, gain: 0.3 }] },
    record: { layers: [...tune('triangle', 0.3, 0.1, 0.22, [523, 523, 523, 698, 880, 784, 880, 1047]), ...tune('square', 0.06, 0.1, 0.2, [262, 262, 262, 349, 440, 392, 440, 523]), { wave: 'noise', from: 3400, to: 2400, sec: 0.9, gain: 0.35, at: 0.7 }, { wave: 'triangle', from: 1397, sec: 0.6, gain: 0.22, at: 0.8 }] },
    bombFire: { layers: [{ wave: 'sine', from: 420, to: 130, sec: 0.22, gain: 0.55 }, { wave: 'noise', from: 900, to: 2200, sec: 0.2, gain: 0.35 }] },
    explode: { layers: [{ wave: 'sine', from: 150, to: 38, sec: 0.45, gain: 1 }, { wave: 'noise', from: 2200, to: 260, sec: 0.42, gain: 0.8 }, { wave: 'triangle', from: 320, to: 90, sec: 0.2, gain: 0.3 }] },
    wear: { layers: [{ wave: 'noise', from: 1600, to: 4200, sec: 0.12, gain: 0.4 }, ...tune('triangle', 0.28, 0.06, 0.12, [659, 880, 1175])] },
    // 도감: 책이 스치며 빠져나와 표지가 넘어가고, 다시 꽂히고, 종이를 넘기는 소리
    bookOut: { layers: [{ wave: 'noise', from: 500, to: 1500, sec: 0.2, gain: 0.45 }, { wave: 'noise', from: 1200, to: 3000, sec: 0.16, gain: 0.4, at: 0.36 }] },
    bookIn: { layers: [{ wave: 'noise', from: 2400, to: 900, sec: 0.14, gain: 0.4 }, { wave: 'sine', from: 150, to: 70, sec: 0.12, gain: 0.7, at: 0.34 }, { wave: 'noise', from: 600, to: 250, sec: 0.08, gain: 0.5, at: 0.34 }] },
    pageTurn: { layers: [{ wave: 'noise', from: 1500, to: 3600, sec: 0.14, gain: 0.4 }] },
    // 강화: 접고, 누르고, 두들기고, 붙는 소리와 결과
    fold: { layers: [{ wave: 'noise', from: 3400, to: 1200, sec: 0.09, gain: 0.55 }, { wave: 'triangle', from: 900, to: 500, sec: 0.05, gain: 0.2 }] },
    press: { layers: [{ wave: 'noise', from: 900, to: 300, sec: 0.16, gain: 0.7 }, { wave: 'sine', from: 180, to: 80, sec: 0.16, gain: 0.7 }] },
    clang: { layers: [{ wave: 'square', from: 1480, to: 1400, sec: 0.32, gain: 0.1 }, { wave: 'triangle', from: 2230, to: 2150, sec: 0.42, gain: 0.2 }, { wave: 'sine', from: 210, to: 70, sec: 0.18, gain: 0.8 }, { wave: 'noise', from: 5000, sec: 0.05, gain: 0.5 }] },
    clank: { layers: [{ wave: 'square', from: 620, to: 540, sec: 0.07, gain: 0.14 }, { wave: 'noise', from: 2600, sec: 0.05, gain: 0.5 }, { wave: 'square', from: 420, to: 300, sec: 0.1, gain: 0.14, at: 0.07 }, { wave: 'noise', from: 1300, sec: 0.08, gain: 0.5, at: 0.07 }] },
    suspense: { layers: [0, 0.09, 0.18, 0.27, 0.36, 0.45].map((at, i): SoundLayer => ({ wave: 'triangle', from: 196 + i * 26, sec: 0.08, gain: 0.26 + i * 0.03, at })) },
    enhanceOk: { layers: [...tune('triangle', 0.32, 0.08, 0.3, [523, 659, 784, 1047, 1319]), ...tune('square', 0.07, 0.08, 0.2, [1047, 1319, 1568]), { wave: 'noise', from: 2600, to: 5000, sec: 0.35, gain: 0.25 }] },
    enhanceGrand: { layers: [{ wave: 'sine', from: 120, to: 32, sec: 1, gain: 1 }, { wave: 'noise', from: 3000, to: 300, sec: 0.8, gain: 0.7 }, ...tune('triangle', 0.32, 0.11, 0.4, [523, 523, 523, 659, 784, 1047, 1319, 1568]), ...tune('square', 0.08, 0.11, 0.34, [262, 262, 262, 330, 392, 523, 659, 784]), { wave: 'triangle', from: 2093, sec: 0.8, gain: 0.2, at: 0.95 }] },
    enhanceFail: { layers: [{ wave: 'triangle', from: 440, to: 200, sec: 0.28, gain: 0.26 }, { wave: 'triangle', from: 330, to: 110, sec: 0.42, gain: 0.26, at: 0.24 }, { wave: 'noise', from: 1200, to: 300, sec: 0.35, gain: 0.35 }] },
    // 캐릭터를 눌렀을 때
    yelp: { layers: [{ wave: 'square', from: 420, to: 1250, sec: 0.12, gain: 0.12 }, { wave: 'triangle', from: 1250, to: 820, sec: 0.16, gain: 0.26, at: 0.11 }] },
    grump: { layers: [0, 0.1, 0.2, 0.3].map((at, i): SoundLayer => ({ wave: 'square', from: i % 2 ? 300 : 380, to: i % 2 ? 240 : 300, sec: 0.08, gain: 0.13, at })) },
    spin: { layers: [{ wave: 'triangle', from: 380, to: 1050, sec: 0.3, gain: 0.24 }, { wave: 'triangle', from: 480, to: 1300, sec: 0.3, gain: 0.24, at: 0.3 }, { wave: 'sine', from: 620, to: 260, sec: 0.55, gain: 0.26, at: 0.75 }] },
    fall: { layers: [{ wave: 'triangle', from: 950, to: 260, sec: 0.26, gain: 0.26 }, { wave: 'sine', from: 170, to: 55, sec: 0.2, gain: 0.8, at: 0.26 }, { wave: 'noise', from: 700, sec: 0.12, gain: 0.5, at: 0.26 }] },
    boing: { layers: [{ wave: 'sine', from: 240, to: 720, sec: 0.12, gain: 0.45 }, { wave: 'sine', from: 760, to: 420, sec: 0.16, gain: 0.3, at: 0.1 }] },
    finish: { layers: tune('triangle', 0.28, 0.13, 0.34, [523, 659, 784, 1047]) },
  },
};
