import type { ChordPart, DrumPart, MelodyPart, TrackDef } from './IMusic.js';

/** 악보를 풀어 낸 소리 하나. voice는 악기나 타악기 이름, freq가 없으면 타악기다. */
export interface NoteEvent {
  voice: string;
  freq?: number;
  at: number;
  sec: number;
  gain: number;
}

const semitones: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const accidentals: Record<string, number> = { '': 0, '#': 1, b: -1 };
/** 밑음에서 몇 반음 위인지 */
const chordShapes: Record<string, number[]> = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11] };

const SOFT = 0.45;
const CHORD_OCTAVE = 4;

const pitch = (letter: string, accidental: string): number => semitones[letter] + accidentals[accidental];
const toFreq = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

const noteToMidi = (name: string): number => {
  const m = /^([A-G])([#b]?)(\d)$/.exec(name);
  if (!m) throw new Error(`Bad note: '${name}'`);
  return pitch(m[1], m[2]) + 12 * (Number(m[3]) + 1);
};

const chordToMidi = (name: string): number[] => {
  const m = /^([A-G])([#b]?)(m7|maj7|m|7|)$/.exec(name);
  if (!m) throw new Error(`Bad chord: '${name}'`);
  return chordShapes[m[3]].map((s) => pitch(m[1], m[2]) + s + 12 * (CHORD_OCTAVE + 1));
};

const words = (line: string): string[] => line.trim().split(/\s+/);

/** 화음의 n번째 음. 화음보다 크면 한 옥타브씩 올라간다. */
const chordTone = (chord: number[], n: number): number => chord[n % chord.length] + 12 * Math.floor(n / chord.length);

class ScoreReader {
  readonly events: NoteEvent[] = [];
  private readonly beatSec: number;
  private readonly barSec: number;

  constructor(private readonly track: TrackDef) {
    this.beatSec = 60 / track.bpm;
    this.barSec = this.beatSec * track.beatsPerBar;
  }

  get sec(): number {
    return this.barSec * this.track.chords.length;
  }

  melody(part: MelodyPart): void {
    if (part.bars.length !== this.track.chords.length) throw new Error(`Melody has ${part.bars.length} bars, expected ${this.track.chords.length}`);
    this.pitched(part, (bar) => words(part.bars[bar]), (token) => token.split('+').map(noteToMidi));
  }

  chords(part: ChordPart): void {
    this.pitched(part, (bar) => words(part.patterns[bar % part.patterns.length]), (token, bar, ratio) => {
      const names = words(this.track.chords[bar]);
      const chord = chordToMidi(names[Math.floor(ratio * names.length)]);
      return token === '*' ? chord : [chordTone(chord, Number(token))];
    });
  }

  drum(part: DrumPart): void {
    this.track.chords.forEach((_, bar) => {
      const line = part.patterns[bar % part.patterns.length];
      [...line].forEach((c, i) => {
        if (c === '.') return;
        this.events.push({ voice: part.drum, at: this.time(bar, i, line.length), sec: 0, gain: part.gain * (c === 'o' ? SOFT : 1) });
      });
    });
  }

  /** 음이 있는 파트를 처음부터 끝까지 읽는다. '-'는 마디를 넘어서도 앞 음을 늘린다. */
  private pitched(part: MelodyPart | ChordPart, cells: (bar: number) => string[], read: (token: string, bar: number, ratio: number) => number[]): void {
    let held: NoteEvent[] = [];
    this.track.chords.forEach((_, bar) => {
      const line = cells(bar);
      line.forEach((token, i) => {
        const end = this.time(bar, i + 1, line.length);
        if (token === '-') {
          for (const e of held) e.sec = end - e.at;
          return;
        }
        held = [];
        if (token === '.') return;
        const at = this.time(bar, i, line.length);
        held = read(token, bar, i / line.length).map((midi) => ({ voice: part.instrument, freq: toFreq(midi + 12 * (part.octave ?? 0)), at, sec: end - at, gain: part.gain }));
        this.events.push(...held);
      });
    });
  }

  private time(bar: number, cell: number, cells: number): number {
    const beat = (cell / cells) * this.track.beatsPerBar;
    const late = Math.abs((beat % 1) - 0.5) < 1e-6 ? (this.track.swing ?? 0) * 0.5 : 0;
    return bar * this.barSec + (beat + late) * this.beatSec;
  }
}

/** 악보 데이터를 시간순 소리 목록으로 푼다. 소리를 내는 방법은 모른다. */
export const readScore = (track: TrackDef): { sec: number; events: NoteEvent[] } => {
  const reader = new ScoreReader(track);
  for (const part of track.parts) {
    if (part.kind === 'melody') reader.melody(part);
    else if (part.kind === 'chords') reader.chords(part);
    else reader.drum(part);
  }
  return { sec: reader.sec, events: reader.events.sort((a, b) => a.at - b.at) };
};
