/** 배음의 크기를 차례로 적어 음색을 만든다(첫 번째가 기준 높이). */
const harmonics = (...gains) => gains.map((gain, i) => ({ ratio: i + 1, gain })).filter((p) => p.gain > 0);
const instruments = {
    recorder: { partials: harmonics(1, 0.12, 0.2, 0.03, 0.05), attack: 0.025, release: 0.06, vibrato: { hz: 5, depth: 0.004 } },
    flute: { partials: harmonics(1, 0.35, 0.08, 0.03), attack: 0.05, release: 0.12, vibrato: { hz: 5.2, depth: 0.006 } },
    clarinet: { partials: harmonics(1, 0.04, 0.5, 0.04, 0.26, 0.02, 0.1), attack: 0.02, release: 0.06 },
    brass: { partials: harmonics(1, 0.75, 0.55, 0.38, 0.24, 0.14, 0.08), attack: 0.018, release: 0.05, halfLife: 0.7 },
    tuba: { partials: harmonics(1, 0.7, 0.4, 0.16, 0.06), attack: 0.012, release: 0.05, halfLife: 0.25 },
    pluck: { partials: harmonics(1, 0.5, 0.28, 0.14, 0.07), attack: 0.004, release: 0.12, halfLife: 0.11 },
    bass: { partials: harmonics(1, 0.55, 0.22, 0.08), attack: 0.008, release: 0.08, halfLife: 0.3 },
    xylophone: { partials: [{ ratio: 1, gain: 1 }, { ratio: 3, gain: 0.25 }, { ratio: 6.1, gain: 0.06 }], attack: 0.002, release: 0.15, halfLife: 0.08 },
    marimba: { partials: [{ ratio: 1, gain: 1 }, { ratio: 3.9, gain: 0.2 }], attack: 0.003, release: 0.18, halfLife: 0.1 },
    steelpan: { partials: [{ ratio: 1, gain: 1 }, { ratio: 2, gain: 0.5 }, { ratio: 3.01, gain: 0.16 }, { ratio: 4.2, gain: 0.07 }], attack: 0.005, release: 0.3, halfLife: 0.2 },
    bell: { partials: [{ ratio: 1, gain: 1 }, { ratio: 2, gain: 0.35 }, { ratio: 3, gain: 0.12 }, { ratio: 5.4, gain: 0.05 }], attack: 0.004, release: 0.7, halfLife: 0.45 },
    pad: { partials: [...harmonics(1, 0.3, 0.12), { ratio: 1.004, gain: 0.7 }], attack: 0.35, release: 0.5 },
    synth: { partials: harmonics(1, 0, 0.4, 0, 0.2, 0, 0.1), attack: 0.004, release: 0.08, halfLife: 0.09 },
    /** 무협 영화의 태평소를 흉내 낸 코맹맹이 나팔 */
    suona: { partials: harmonics(1, 0.8, 0.9, 0.5, 0.42, 0.24, 0.16), attack: 0.02, release: 0.07, vibrato: { hz: 5.6, depth: 0.009 } },
    /** 갈대 피리 */
    ney: { partials: harmonics(1, 0.1, 0.42, 0.06, 0.16), attack: 0.06, release: 0.14, vibrato: { hz: 5, depth: 0.011 } },
    /** 살짝 어긋난 두 줄기 소리가 떨리는 손풍금 */
    accordion: { partials: [...harmonics(1, 0.55, 0.5, 0.3, 0.22, 0.12), { ratio: 1.007, gain: 0.7 }, { ratio: 2.014, gain: 0.35 }], attack: 0.03, release: 0.07 },
    /** 손톱으로 뜯는 긴 울림의 현악기 */
    zither: { partials: harmonics(1, 0.62, 0.4, 0.26, 0.15, 0.08), attack: 0.003, release: 0.3, halfLife: 0.26 },
    /** 땅을 울리는 긴 나무 관악기 */
    didgeridoo: { partials: harmonics(1, 0.7, 0.9, 0.5, 0.6, 0.3, 0.35, 0.2), attack: 0.04, release: 0.1, vibrato: { hz: 3.2, depth: 0.012 } },
    /** 휘파람 */
    whistle: { partials: harmonics(1, 0.06), attack: 0.03, release: 0.09, vibrato: { hz: 5.6, depth: 0.008 } },
    theremin: { partials: harmonics(1, 0.22, 0.06), attack: 0.09, release: 0.25, vibrato: { hz: 5.8, depth: 0.011 } },
};
const whistle = (at, sec) => [{ wave: 'sine', from: 2350, to: 2300, sec, gain: 0.6, at }, { wave: 'sine', from: 2480, to: 2440, sec, gain: 0.5, at }, { wave: 'noise', from: 2400, sec, gain: 0.5, at }];
const drums = {
    kick: [{ wave: 'sine', from: 170, to: 48, sec: 0.2, gain: 1 }, { wave: 'noise', from: 1800, sec: 0.015, gain: 0.3 }],
    bassDrum: [{ wave: 'sine', from: 130, to: 55, sec: 0.32, gain: 1 }, { wave: 'noise', from: 500, to: 200, sec: 0.06, gain: 0.5 }],
    snare: [{ wave: 'noise', from: 2600, to: 1800, sec: 0.2, gain: 1.1 }, { wave: 'sine', from: 240, to: 170, sec: 0.08, gain: 0.45 }],
    clap: [0, 0.012, 0.025].map((at) => ({ wave: 'noise', from: 1500, sec: 0.16, gain: 0.7, at })),
    hat: [{ wave: 'noise', from: 3900, sec: 0.1, gain: 1.1 }],
    shaker: [{ wave: 'noise', from: 3400, sec: 0.14, gain: 0.8 }],
    sleighBell: [{ wave: 'sine', from: 4100, sec: 0.24, gain: 0.32 }, { wave: 'sine', from: 5230, sec: 0.18, gain: 0.26 }, { wave: 'noise', from: 3900, sec: 0.12, gain: 0.6 }],
    cymbal: [{ wave: 'noise', from: 3800, to: 3000, sec: 1.1, gain: 0.7 }],
    woodblock: [{ wave: 'sine', from: 950, to: 880, sec: 0.06, gain: 0.8 }],
    conga: [{ wave: 'sine', from: 300, to: 210, sec: 0.16, gain: 0.8 }],
    whistle: whistle(0, 0.28),
    chirp: [0, 0.11, 0.2].map((at) => ({ wave: 'sine', from: 2300, to: 3300, sec: 0.09, gain: 0.5, at })),
    hoot: [{ wave: 'sine', from: 400, to: 340, sec: 0.3, gain: 0.8 }, { wave: 'sine', from: 390, to: 310, sec: 0.55, gain: 0.9, at: 0.38 }],
    taiko: [{ wave: 'sine', from: 120, to: 52, sec: 0.42, gain: 1.1 }, { wave: 'noise', from: 320, to: 140, sec: 0.12, gain: 0.8 }],
    rim: [{ wave: 'noise', from: 1900, sec: 0.04, gain: 0.9 }, { wave: 'sine', from: 820, sec: 0.03, gain: 0.4 }],
    gong: [{ wave: 'sine', from: 196, to: 188, sec: 2.6, gain: 0.6 }, { wave: 'sine', from: 277, to: 268, sec: 2, gain: 0.35 }, { wave: 'sine', from: 431, sec: 1.4, gain: 0.2 }, { wave: 'noise', from: 900, to: 400, sec: 1.6, gain: 0.5 }],
    surf: [{ wave: 'noise', from: 350, to: 900, sec: 2.6, gain: 0.9 }],
    blip: [{ wave: 'sine', from: 1500, to: 2600, sec: 0.12, gain: 0.5 }, { wave: 'sine', from: 2600, to: 1300, sec: 0.16, gain: 0.4, at: 0.12 }],
};
/** 첫 화면: 천하제일을 가리러 고수가 걸어 나오는, 쓸데없이 웅장한 입장곡 */
const grandEntrance = {
    bpm: 108,
    beatsPerBar: 4,
    chords: ['Am', 'Am', 'C', 'G', 'Am', 'F', 'G', 'Am', 'F', 'C', 'G', 'Am', 'F', 'G', 'C', 'E7'],
    parts: [
        { kind: 'melody', instrument: 'suona', gain: 0.26, bars: [
                'A4 - - E5 - D5 E5 -', 'A5 - G5 A5 E5 - - .', 'G5 - E5 G5 C5 - D5 E5', 'D5 - - - B4 - D5 .',
                'A4 - - E5 - D5 E5 -', 'A5 - C6 - A5 - F5 -', 'G5 - A5 G5 D5 - B4 -', 'A4 - - - - - . .',
                ...Array(4).fill('.'),
                'A5 - - C6 A5 - F5 -', 'B5 - - D6 B5 - G5 -', 'C6 - G5 - E5 - G5 -', 'E5 - G#5 - B5 - - .',
            ] },
        { kind: 'melody', instrument: 'flute', gain: 0.44, bars: [
                ...Array(8).fill('.'),
                'C5 - F5 - A5 - - G5', 'G5 - E5 - C5 - - .', 'D5 - G5 - B5 - - A5', 'A5 - E5 - C5 - D5 E5',
                ...Array(4).fill('.'),
            ] },
        { kind: 'chords', instrument: 'pluck', gain: 0.3, octave: 1, patterns: ['. . 0 1 2 . 1 .', '. . 0 1 2 3 2 1'] },
        { kind: 'chords', instrument: 'brass', gain: 0.09, patterns: ['* . . * . . . .', '* . . * . . * .'] },
        { kind: 'chords', instrument: 'tuba', gain: 0.5, octave: -1, patterns: ['0 - . 0 2 . . .', '0 - . 0 2 . 1 .'] },
        { kind: 'drum', drum: 'taiko', gain: 0.6, patterns: ['x..xx...', 'x..xx.xx'] },
        { kind: 'drum', drum: 'rim', gain: 0.36, patterns: ['..x...x.', '..x..ox.'] },
        { kind: 'drum', drum: 'gong', gain: 0.55, patterns: ['x.......', ...Array(7).fill('........')] },
    ],
};
/** 운동장: 리코더와 실로폰이 통통 튀는 등굣길 */
const playground = {
    bpm: 126,
    beatsPerBar: 4,
    swing: 0.3,
    chords: ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G', 'F', 'C', 'Dm', 'C', 'F', 'Em', 'F', 'G'],
    parts: [
        { kind: 'melody', instrument: 'recorder', gain: 0.42, bars: [
                'E5 . G5 . E5 D5 C5 .', 'A4 . C5 . E5 - - .', 'F5 . A5 . F5 E5 D5 .', 'D5 . G5 . D5 - - .',
                'E5 . G5 . E5 D5 C5 .', 'A4 C5 E5 . A5 - G5 .', 'F5 . E5 . D5 . C5 .', 'D5 B4 G4 . G5 . . .',
                'A5 - A5 G5 F5 . A5 .', 'G5 - G5 F5 E5 . G5 .', 'F5 - F5 E5 D5 . F5 .', 'E5 D5 C5 D5 E5 - - .',
                'A5 - A5 G5 F5 . A5 .', 'G5 - G5 A5 B5 . G5 .', 'A5 G5 F5 E5 D5 . F5 .', 'G5 . A5 . B5 - - .',
            ] },
        { kind: 'chords', instrument: 'xylophone', gain: 0.4, octave: 1, patterns: ['. . . . . . 2 3', '. . . . 3 . 2 .'] },
        { kind: 'chords', instrument: 'pluck', gain: 0.13, patterns: ['. * . * . * . *'] },
        { kind: 'chords', instrument: 'bass', gain: 0.5, octave: -1, patterns: ['0 . . . 2 . . .', '0 . . . 2 . 1 .'] },
        { kind: 'drum', drum: 'kick', gain: 0.5, patterns: ['x...x...'] },
        { kind: 'drum', drum: 'clap', gain: 0.4, patterns: ['..x...x.', '..x...xx'] },
        { kind: 'drum', drum: 'hat', gain: 0.3, patterns: ['xoxoxoxo'] },
    ],
};
/** 이집트: 갈대 피리가 뱀처럼 감기는 사막의 가락 */
const egypt = {
    bpm: 108,
    beatsPerBar: 4,
    chords: ['E', 'E', 'F', 'E', 'E', 'E', 'F', 'E', 'Am', 'G', 'F', 'E', 'Am', 'G', 'F', 'E'],
    parts: [
        { kind: 'melody', instrument: 'ney', gain: 0.4, bars: [
                'E5 - - F5 G#5 - F5 E5', 'F5 - E5 D5 E5 - - .', 'C5 - D5 C5 F5 - E5 D5', 'E5 - - - - - . .',
                'E5 - - F5 G#5 - A5 B5', 'C6 - B5 A5 G#5 - F5 .', 'A5 - G#5 F5 E5 - D5 C5', 'B4 - D5 F5 E5 - - .',
                'A5 - - B5 C6 - B5 A5', 'G5 - - A5 B5 - A5 G5', 'F5 - - G5 A5 - G5 F5', 'E5 F5 G#5 - F5 - E5 .',
                'A5 - C6 - E6 - - D6', 'D6 - B5 - G5 - - A5', 'C6 - A5 - F5 - E5 D5', 'E5 - F5 D5 E5 - - .',
            ] },
        { kind: 'chords', instrument: 'pluck', gain: 0.32, octave: 1, patterns: ['0 . 0 1 . 2 1 .', '0 . 0 1 2 . 3 2'] },
        { kind: 'chords', instrument: 'bass', gain: 0.55, octave: -1, patterns: ['0 . . 0 . . 2 .'] },
        { kind: 'drum', drum: 'conga', gain: 0.5, patterns: ['x..x..x.', 'x..x.xx.'] },
        { kind: 'drum', drum: 'rim', gain: 0.3, patterns: ['..x..x.x', '..xx.x.x'] },
        { kind: 'drum', drum: 'shaker', gain: 0.34, patterns: ['xoxoxoxo'] },
    ],
};
/** 들판: 플루트가 바람처럼 흐르는 왈츠 */
const field = {
    bpm: 156,
    beatsPerBar: 3,
    chords: ['G', 'D', 'Em', 'C', 'G', 'D', 'C', 'D', 'G', 'D', 'Em', 'C', 'G', 'D', 'G', 'G', 'C', 'G', 'Am', 'D', 'C', 'G', 'D', 'D7'],
    parts: [
        { kind: 'melody', instrument: 'flute', gain: 0.42, bars: [
                'D5 - G5 - B5 -', 'A5 - - - F#5 -', 'G5 - F#5 - E5 -', 'E5 - - - D5 C5', 'B4 - D5 - G5 -', 'F#5 - - - A5 -', 'G5 - E5 - C5 -', 'D5 - - - - .',
                'D5 - G5 - B5 -', 'A5 - - - D6 -', 'B5 - G5 - E5 -', 'C6 - - - B5 A5', 'B5 - G5 - D5 -', 'A5 - F#5 - D5 -', 'G5 - - - - -', '- - . . D5 E5',
                'E5 - G5 - C6 -', 'B5 - - - G5 -', 'A5 - C6 - E6 -', 'D6 - - - A5 -', 'C6 - B5 - A5 -', 'B5 - G5 - D5 -', 'E5 - F#5 - A5 -', 'D5 - - - . .',
            ] },
        { kind: 'chords', instrument: 'pluck', gain: 0.17, patterns: ['. . * . * .'] },
        { kind: 'chords', instrument: 'xylophone', gain: 0.16, octave: 1, patterns: ['. . . . . .', '. . 0 1 2 3', '. . . . . .', '3 2 1 . . .'] },
        { kind: 'chords', instrument: 'bass', gain: 0.55, octave: -1, patterns: ['0 - - . . .', '0 - - . 2 .'] },
        { kind: 'drum', drum: 'shaker', gain: 0.4, patterns: ['x.o.o.', 'x.o.oo'] },
        { kind: 'drum', drum: 'kick', gain: 0.35, patterns: ['x.....'] },
        { kind: 'drum', drum: 'chirp', gain: 0.22, patterns: ['......', '......', '......', '....x.', '......', '......', '..x...', '......'] },
    ],
};
/** 파리: 손풍금이 빙글빙글 도는 골목 왈츠 */
const paris = {
    bpm: 172,
    beatsPerBar: 3,
    chords: ['Am', 'Am', 'Dm', 'Am', 'E7', 'E7', 'Am', 'E7', 'Am', 'Am', 'Dm', 'Am', 'E7', 'E7', 'Am', 'Am', 'Dm', 'G7', 'C', 'F', 'Dm', 'E7', 'Am', 'E7'],
    parts: [
        { kind: 'melody', instrument: 'accordion', gain: 0.3, bars: [
                'E5 - A5 - C6 -', 'B5 A5 G#5 A5 E5 -', 'F5 - A5 - D6 -', 'C6 - - - A5 -', 'B5 - G#5 - E5 -', 'D6 C6 B5 A5 G#5 -', 'A5 - C6 - E6 -', 'E6 - - - . .',
                'E5 - A5 - C6 -', 'B5 A5 G#5 A5 E5 -', 'F5 - A5 - D6 -', 'C6 - - - A5 -', 'B5 - G#5 - E5 -', 'F5 E5 D5 C5 B4 -', 'A4 - C5 - E5 -', 'A5 - - - . .',
                'D6 - - C6 A5 F5', 'B5 - - A5 G5 F5', 'E5 - G5 - C6 -', 'A5 - - - C6 -', 'D6 - - C6 A5 F5', 'E5 - G#5 - B5 -', 'A5 - - - - -', 'E5 F5 F#5 G5 G#5 .',
            ] },
        { kind: 'chords', instrument: 'accordion', gain: 0.075, patterns: ['. . * . * .'] },
        { kind: 'chords', instrument: 'pluck', gain: 0.2, patterns: ['. . * . * .'] },
        { kind: 'chords', instrument: 'bass', gain: 0.6, octave: -1, patterns: ['0 - . . . .', '2 - . . . .'] },
        { kind: 'chords', instrument: 'xylophone', gain: 0.13, octave: 1, patterns: ['. . . . . .', '. . . . . .', '. . . . . .', '0 1 2 3 2 1'] },
        { kind: 'drum', drum: 'kick', gain: 0.34, patterns: ['x.....'] },
        { kind: 'drum', drum: 'hat', gain: 0.24, patterns: ['..x.x.', '..x.xo'] },
    ],
};
/** 숲: 클라리넷과 마림바가 살금살금 걷는 단조 */
const forest = {
    bpm: 114,
    beatsPerBar: 4,
    swing: 0.2,
    chords: ['Dm', 'Dm', 'Bb', 'A7', 'Dm', 'Dm', 'Gm A7', 'Dm', 'F', 'C', 'Gm', 'Dm', 'F', 'C', 'Bb', 'A7'],
    parts: [
        { kind: 'melody', instrument: 'clarinet', gain: 0.42, bars: [
                'D4 . F4 . A4 . G#4 A4', 'F4 . D4 . . . A3 .', 'D4 . F4 . Bb4 . A4 Bb4', 'G4 . E4 . C#4 . . .',
                'D4 . F4 . A4 . G#4 A4', 'D5 . A4 . . . F4 .', 'G4 . Bb4 . A4 . C#4 .', 'D4 . . . . . . .',
                'C5 - - A4 F4 . A4 .', 'G4 - - E4 C4 . . .', 'Bb4 - - G4 D4 . G4 .', 'F4 - - - - - . .',
                'C5 - - A4 F4 . A4 .', 'G4 . C5 . E5 . . .', 'D5 . Bb4 . F4 . D4 .', 'E4 . C#4 . A3 . . .',
            ] },
        { kind: 'chords', instrument: 'marimba', gain: 0.38, octave: 1, patterns: ['0 . 2 . 1 . 2 .', '0 . 2 . 3 . 2 1'] },
        { kind: 'chords', instrument: 'bass', gain: 0.55, octave: -1, patterns: ['0 . . . 2 . . .', '0 . . 0 2 . 1 .'] },
        { kind: 'drum', drum: 'woodblock', gain: 0.34, patterns: ['..x..xx.', '..x.x..o'] },
        { kind: 'drum', drum: 'shaker', gain: 0.32, patterns: ['o.x.o.x.'] },
        { kind: 'drum', drum: 'kick', gain: 0.4, patterns: ['x...x...'] },
        { kind: 'drum', drum: 'hoot', gain: 0.24, patterns: ['........', '....x...', '........', '........', '........', '........', '........', '..x.....'] },
    ],
};
/** 만리장성: 뜯는 현 위로 피리가 흐르고 북이 산을 울린다 */
const greatWall = {
    bpm: 100,
    beatsPerBar: 4,
    chords: ['D', 'A', 'Bm', 'G', 'D', 'A', 'G', 'D', 'Bm', 'Bm', 'G', 'A', 'Bm', 'G', 'A', 'D'],
    parts: [
        { kind: 'melody', instrument: 'flute', gain: 0.42, bars: [
                'D5 - E5 F#5 A5 - - -', 'B5 - A5 F#5 E5 - - .', 'F#5 - E5 D5 B4 - D5 -', 'B4 - D5 E5 D5 - - .',
                'D5 - E5 F#5 A5 - B5 -', 'D6 - B5 A5 E5 - - .', 'B5 - A5 - E5 - F#5 E5', 'D5 - - - - - . .',
                'F#5 - A5 - B5 - D6 -', 'B5 - A5 F#5 F#5 - - .', 'G5 - B5 - D6 - B5 -', 'A5 - - B5 A5 - E5 .',
                'F#5 - A5 - B5 - D6 -', 'E6 - D6 B5 D6 - - .', 'B5 - A5 F#5 E5 - F#5 E5', 'D5 - - - - - . .',
            ] },
        { kind: 'chords', instrument: 'zither', gain: 0.34, octave: 1, patterns: ['0 1 2 3 . 2 1 .', '0 . 2 1 3 . 2 .'] },
        { kind: 'chords', instrument: 'bass', gain: 0.5, octave: -1, patterns: ['0 - - . 2 - . .'] },
        { kind: 'drum', drum: 'taiko', gain: 0.55, patterns: ['x...x...', 'x..xx...', 'x...x...', 'x..xx.xx'] },
        { kind: 'drum', drum: 'woodblock', gain: 0.32, patterns: ['..x...x.', '..x..xx.'] },
        { kind: 'drum', drum: 'gong', gain: 0.4, patterns: ['x.......', ...Array(7).fill('........')] },
    ],
};
/** 바다: 스틸팬이 파도를 타는 여름 섬 */
const sea = {
    bpm: 122,
    beatsPerBar: 4,
    chords: ['F', 'Bb', 'C', 'F', 'F', 'Bb', 'C', 'F', 'Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'C', 'F'],
    parts: [
        { kind: 'melody', instrument: 'steelpan', gain: 0.5, bars: [
                'A5 . . F5 . C5 F5 .', 'D6 . . Bb5 . F5 . .', 'C6 . . G5 . E5 G5 .', 'A5 . . F5 . . . .',
                'A5 . . F5 . C5 F5 .', 'D6 . . Bb5 . D6 . .', 'C6 . Bb5 . G5 . E5 .', 'F5 . . . . C5 D5 E5',
                'F5 . . A5 . . D6 .', 'D6 . C6 Bb5 . . F5 .', 'A5 . . C6 . . F6 .', 'E6 . D6 C6 . . G5 .',
                'F5 . . A5 . . D6 .', 'F6 . D6 Bb5 . . D6 .', 'C6 . . G5 . E5 . .', 'F5 . . C5 . . F5 .',
            ] },
        { kind: 'chords', instrument: 'pluck', gain: 0.19, patterns: ['. . * . . * * .'] },
        { kind: 'chords', instrument: 'bass', gain: 0.6, octave: -1, patterns: ['0 - . 2 - . 0 .'] },
        { kind: 'drum', drum: 'kick', gain: 0.45, patterns: ['x...x...'] },
        { kind: 'drum', drum: 'conga', gain: 0.35, patterns: ['...x..xx', '...x..x.'] },
        { kind: 'drum', drum: 'shaker', gain: 0.4, patterns: ['xoxoxoxo'] },
        { kind: 'drum', drum: 'surf', gain: 0.6, patterns: ['x.......', '........', '........', '........'] },
    ],
};
/** 호주: 땅을 울리는 관악기 위로 휘파람을 부는 여름 */
const australia = {
    bpm: 112,
    beatsPerBar: 4,
    chords: ['D', 'D', 'G', 'D', 'D', 'D', 'A', 'A', 'G', 'G', 'D', 'D', 'G', 'A', 'D', 'D'],
    parts: [
        { kind: 'melody', instrument: 'whistle', gain: 0.4, bars: [
                'F#5 - A5 F#5 D5 - E5 F#5', 'A5 - - F#5 D5 - . .', 'G5 - B5 G5 D5 - G5 A5', 'F#5 - - - - - . .',
                'F#5 - A5 F#5 D5 - E5 F#5', 'A5 - B5 - D6 - A5 -', 'C#6 - B5 A5 E5 - A5 -', 'A5 - - - - - . .',
                'B5 - D6 B5 G5 - A5 B5', 'D6 - - B5 G5 - . .', 'A5 - F#5 A5 D5 - F#5 -', 'A5 - - - - - . .',
                'B5 - D6 B5 G5 - A5 B5', 'C#6 - - A5 E5 - G5 E5', 'D5 - F#5 A5 D6 - A5 F#5', 'D5 - - - - - . .',
            ] },
        { kind: 'chords', instrument: 'didgeridoo', gain: 0.34, octave: -1, patterns: ['0 - - 0 - 0 - .', '0 - - 0 0 - 0 .'] },
        { kind: 'chords', instrument: 'marimba', gain: 0.32, octave: 1, patterns: ['0 . 1 2 . 1 2 .', '0 . 2 1 . 3 2 .'] },
        { kind: 'drum', drum: 'woodblock', gain: 0.4, patterns: ['x..x..x.', 'x..x.xx.'] },
        { kind: 'drum', drum: 'conga', gain: 0.4, patterns: ['..x..x.x', '..x..xx.'] },
        { kind: 'drum', drum: 'shaker', gain: 0.34, patterns: ['xoxoxoxo'] },
    ],
};
/** 눈 내리는 설산: 종소리와 썰매 방울이 울리는 아련한 겨울 */
const snow = {
    bpm: 100,
    beatsPerBar: 4,
    chords: ['Am', 'F', 'C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G', 'Em', 'Am', 'Dm', 'F', 'E7', 'E7'],
    parts: [
        { kind: 'melody', instrument: 'bell', gain: 0.5, bars: [
                'A4 - C5 - E5 - - -', 'F5 - E5 - C5 - - -', 'G4 - C5 - E5 - D5 C5', 'D5 - - - - - . .',
                'A4 - C5 - E5 - A5 -', 'G5 - F5 - C5 - - -', 'E5 - D5 - C5 - G4 -', 'B4 - - - D5 - - -',
                'A5 - - G5 F5 - C5 -', 'B5 - - A5 G5 - D5 -', 'G5 - E5 - B4 - E5 -', 'C5 - B4 - A4 - - -',
                'D5 - F5 - A5 - - -', 'C6 - A5 - F5 - - -', 'G#5 - - - B5 - - -', 'E5 - - - - - . .',
            ] },
        { kind: 'chords', instrument: 'pad', gain: 0.1, patterns: ['* - - - - - - -'] },
        { kind: 'chords', instrument: 'pluck', gain: 0.17, octave: 1, patterns: ['0 . 1 . 2 . 1 .', '0 . 1 . 3 . 2 .'] },
        { kind: 'chords', instrument: 'bass', gain: 0.5, octave: -1, patterns: ['0 - - - 2 - . .'] },
        { kind: 'drum', drum: 'sleighBell', gain: 0.4, patterns: ['xoxoxoxo'] },
        { kind: 'drum', drum: 'kick', gain: 0.4, patterns: ['x...x...', 'x..xx...'] },
        { kind: 'drum', drum: 'clap', gain: 0.18, patterns: ['..x...x.'] },
    ],
};
/** 뉴욕: 클라리넷이 어깨를 들썩이는 저녁의 스윙 재즈 */
const newYork = {
    bpm: 138,
    beatsPerBar: 4,
    swing: 0.33,
    chords: ['Dm7', 'G7', 'Cmaj7', 'A7', 'Dm7', 'G7', 'Cmaj7', 'Cmaj7', 'Fmaj7', 'Fm', 'Em7', 'A7', 'Dm7', 'G7', 'Cmaj7', 'A7'],
    parts: [
        { kind: 'melody', instrument: 'clarinet', gain: 0.42, bars: [
                'F5 - A5 C6 . A5 F5 .', 'D5 - F5 - B4 - . .', 'E5 - G5 B5 . G5 E5 .', 'C#5 - E5 - G5 - - .',
                'A5 - F5 A5 . C6 - A5', 'B5 - G5 - F5 - D5 .', 'E5 - - G5 - - C6 -', 'C6 - - - - . . .',
                'A5 - C6 - E6 - C6 .', 'G#5 - C6 - F6 - C6 .', 'G5 - B5 - D6 - B5 .', 'A5 - G5 - E5 - C#5 .',
                'D5 F5 A5 C6 . A5 F5 D5', 'G5 B5 D6 F6 . D6 B5 G5', 'E6 - - C6 - - G5 -', 'E5 - . . C#5 E5 G5 .',
            ] },
        { kind: 'chords', instrument: 'brass', gain: 0.07, patterns: ['. . . * . . * .', '. . . . . . . .'] },
        { kind: 'chords', instrument: 'pluck', gain: 0.18, patterns: ['* . . * . . . .', '. . * . . * . .'] },
        { kind: 'chords', instrument: 'bass', gain: 0.62, octave: -1, patterns: ['0 . 1 . 2 . 3 .', '0 . 2 . 1 . 2 .'] },
        { kind: 'drum', drum: 'hat', gain: 0.34, patterns: ['x.xox.xo'] },
        { kind: 'drum', drum: 'snare', gain: 0.16, patterns: ['..x...x.', '..x...xo'] },
        { kind: 'drum', drum: 'kick', gain: 0.34, patterns: ['x...x...'] },
    ],
};
/** 우주: 반짝이는 신시사이저 위로 외계 신호 같은 가락 */
const space = {
    bpm: 116,
    beatsPerBar: 4,
    chords: ['Em', 'C', 'G', 'D', 'Em', 'C', 'Am', 'B7', 'C', 'D', 'Em', 'G', 'C', 'D', 'Em', 'B7'],
    parts: [
        { kind: 'melody', instrument: 'theremin', gain: 0.42, bars: [
                'B4 - - - E5 - - -', 'G5 - - - E5 - - -', 'D5 - - - B4 - - -', 'A4 - - - F#5 - - -',
                'E5 - - - G5 - - -', 'C6 - - - B5 - G5 -', 'A5 - - - E5 - - -', 'F#5 - - - D#5 - . .',
                'E5 - G5 - C6 - - -', 'D6 - C6 - A5 - - -', 'B5 - - - G5 - E5 -', 'D5 - - - - - . .',
                'E5 - G5 - C6 - - -', 'D6 - E6 - F#6 - - -', 'E6 - - - B5 - - -', 'D#5 - - - F#5 - - .',
            ] },
        { kind: 'chords', instrument: 'synth', gain: 0.36, patterns: ['0 1 2 3 2 1 2 3 0 1 2 3 4 3 2 1'] },
        { kind: 'chords', instrument: 'pad', gain: 0.07, patterns: ['* - - - - - - -'] },
        { kind: 'chords', instrument: 'bass', gain: 0.45, octave: -1, patterns: ['0 0 0 0 0 0 0 0'] },
        { kind: 'drum', drum: 'kick', gain: 0.6, patterns: ['x.x.x.x.'] },
        { kind: 'drum', drum: 'clap', gain: 0.35, patterns: ['..x...x.'] },
        { kind: 'drum', drum: 'hat', gain: 0.28, patterns: ['.x.x.x.x'] },
        { kind: 'drum', drum: 'blip', gain: 0.3, patterns: ['........', '......x.', '........', '.....x..'] },
    ],
};
/** 서울: 가야금과 대금이 주고받는 세마치장단 */
const seoul = {
    bpm: 132,
    beatsPerBar: 3,
    chords: ['C', 'C', 'F', 'C', 'Am', 'G', 'C', 'C', 'C', 'Am', 'F', 'C', 'Am', 'G', 'C', 'C', 'F', 'C', 'F', 'C', 'Am', 'G', 'G', 'G'],
    parts: [
        { kind: 'melody', instrument: 'zither', gain: 0.5, bars: [
                'G5 - - A5 G5 E5', 'G5 - - - - .', 'A5 - C6 - A5 G5', 'E5 - - - D5 C5', 'A4 - C5 - D5 E5', 'D5 - - E5 D5 -', 'C5 - - - - -', '- - . . E5 G5',
                'G5 - - A5 C6 A5', 'C6 - - - A5 -', 'A5 - C6 - D6 C6', 'G5 - - - E5 -', 'A5 - G5 - E5 D5', 'D5 - E5 G5 D5 -', 'C5 - - - - -', '- - . . . .',
                ...Array(8).fill('.'),
            ] },
        { kind: 'melody', instrument: 'ney', gain: 0.36, bars: [
                ...Array(15).fill('.'), '. . . . G5 A5',
                'C6 - - D6 C6 A5', 'G5 - - - E5 G5', 'A5 - C6 - D6 E6', 'E6 - - - D6 C6', 'D6 - C6 - A5 -', 'G5 - A5 - D5 E5', 'D5 - - - E5 D5', 'D5 - - - . .',
            ] },
        { kind: 'chords', instrument: 'zither', gain: 0.2, patterns: ['0 . 2 1 3 .', '0 . 1 2 . 1'] },
        { kind: 'chords', instrument: 'bass', gain: 0.45, octave: -1, patterns: ['0 - - . 2 .'] },
        { kind: 'drum', drum: 'taiko', gain: 0.5, patterns: ['x..x..', 'x.x...'] },
        { kind: 'drum', drum: 'rim', gain: 0.42, patterns: ['..x.xx', '...xx.'] },
        { kind: 'drum', drum: 'gong', gain: 0.3, patterns: ['x.....', ...Array(7).fill('......')] },
    ],
};
/** 보스전: 운동회 달리기. 앞부분은 오펜바흐 "천국과 지옥"(1858, 저작권 만료)의 가락을 새로 편곡했고, 뒷부분은 새로 지었다. */
const sportsGallop = [
    'C5 - - - D5 F5 E5 D5', 'G5 . G5 . G5 A5 E5 F5', 'D5 . D5 . D5 F5 E5 D5', 'C5 C6 B5 A5 G5 F5 E5 D5',
    'C5 - - - D5 F5 E5 D5', 'G5 . G5 . G5 A5 E5 F5', 'D5 . D5 . D5 F5 E5 D5', 'C5 G5 D5 E5 C5 . . .',
];
const sportsDay = {
    bpm: 156,
    beatsPerBar: 4,
    chords: ['C G7', 'C', 'G7', 'C G7', 'C G7', 'C', 'G7', 'C G7 C C', 'F', 'F', 'C', 'C', 'Dm', 'G', 'G7', 'G7'],
    parts: [
        { kind: 'melody', instrument: 'brass', gain: 0.32, bars: [
                ...sportsGallop,
                'C5 . C5 C5 F5 - A5 -', 'C6 - A5 - F5 - . .', 'G5 . G5 G5 E5 - G5 -', 'C6 - G5 - E5 - . .',
                'D5 . D5 D5 F5 - A5 -', 'B5 - A5 - G5 - . .', 'G5 A5 B5 C6 D6 - B5 -', 'G5 . G5 . G5 G5 G5 .',
            ] },
        { kind: 'melody', instrument: 'xylophone', gain: 0.22, octave: 1, bars: [...sportsGallop, ...Array(8).fill('.')] },
        { kind: 'chords', instrument: 'pluck', gain: 0.16, patterns: ['. * . * . * . *'] },
        { kind: 'chords', instrument: 'tuba', gain: 0.45, octave: -1, patterns: ['0 . 2 . 0 . 2 .'] },
        { kind: 'drum', drum: 'bassDrum', gain: 0.6, patterns: ['x.x.x.x.'] },
        { kind: 'drum', drum: 'snare', gain: 0.34, patterns: ['..xo..xx..xo..xo', '..xo..xx..xoxoxo'] },
        { kind: 'drum', drum: 'cymbal', gain: 0.32, patterns: ['x.......', ...Array(7).fill('........')] },
        { kind: 'drum', drum: 'clap', gain: 0.6, patterns: [...Array(8).fill('........'), ...Array(8).fill('..x...x.')] },
        { kind: 'drum', drum: 'whistle', gain: 0.42, patterns: [...Array(9).fill('........'), '......xx', '........', '......xx', '........', '......xx', '........', 'x.x.xxx.'] },
    ],
};
/** 배경음 전체. 새 곡은 악보를 추가하고 config/scenery.ts의 풍경에 이름을 적는다. */
export const music = {
    volume: 0.35,
    duckRatio: 0.35,
    fadeOutSec: 0.8,
    fadeInSec: 0.05,
    sampleRate: 24000,
    loudness: 0.13,
    peak: 0.9,
    instruments,
    drums,
    tracks: { grandEntrance, playground, egypt, field, paris, forest, greatWall, sea, australia, snow, newYork, space, seoul, sportsDay },
    home: 'grandEntrance',
    boss: 'sportsDay',
    bossDelaySec: 1.4,
    nextDelaySec: 1.8,
};
