import type { SoundLayer } from './IAudio.js';

/** 배경음 계약. 한 번에 한 곡만 흐르고, 곡을 바꾸면 앞 곡은 잦아든다. */
export interface IMusic {
  /** 이미 흐르는 곡이면 그대로 둔다. null이면 잦아들며 멈춘다 */
  play(id: string | null, delaySec?: number): void;
  /** 곧 나올 곡을 미리 만들어 둔다 */
  prepare(id: string): void;
  /** 잠시 작게 튼다(일시정지). false면 원래 크기로 돌아온다 */
  duck(on: boolean): void;
}

/** 음색을 이루는 순음 하나. */
export interface Partial {
  /** 기준 높이의 몇 배 */
  ratio: number;
  gain: number;
}

export interface InstrumentDef {
  partials: Partial[];
  attack: number;
  release: number;
  /** 소리가 절반으로 줄어드는 시간(초). 없으면 누르는 동안 그대로 */
  halfLife?: number;
  /** 음 떨림: 빠르기(Hz)와 깊이(음높이 비율) */
  vibrato?: { hz: number; depth: number };
}

interface PartBase {
  gain: number;
  /** 옥타브를 올리거나 내린다 */
  octave?: number;
}

/**
 * 가락: 마디마다 한 줄. 칸을 띄어 쓰고, 칸 수가 곧 그 마디를 나누는 수다.
 * 'C5' 음, 'C4+E4' 겹친 음, '-' 앞 음 이어 가기, '.' 쉼
 */
export interface MelodyPart extends PartBase {
  kind: 'melody';
  instrument: string;
  bars: string[];
}

/**
 * 반주: 화음(TrackDef.chords)을 따라 자동으로 음을 고른다. 마디 무늬를 차례로 되풀이한다.
 * 숫자는 화음의 몇 번째 음(0이 밑음, 화음보다 크면 한 옥타브 위), '*' 화음 전체, '-' 이어 가기, '.' 쉼
 */
export interface ChordPart extends PartBase {
  kind: 'chords';
  instrument: string;
  patterns: string[];
}

/** 타악기: 한 글자가 한 칸. 'x' 세게, 'o' 여리게, '.' 쉼. 마디 무늬를 차례로 되풀이한다. */
export interface DrumPart {
  kind: 'drum';
  drum: string;
  gain: number;
  patterns: string[];
}

export type PartDef = MelodyPart | ChordPart | DrumPart;

export interface TrackDef {
  bpm: number;
  beatsPerBar: number;
  /** 마디마다 화음. 한 마디에 둘 이상이면 띄어 쓴다(예: 'C G7') */
  chords: string[];
  /** 엇박을 늦추는 정도(8분음표 길이의 비율). 통통 튀는 느낌 */
  swing?: number;
  parts: PartDef[];
}

export interface MusicConfig {
  /** 전체 크기(0~1). 0이면 끔 */
  volume: number;
  /** 일시정지 때 줄이는 비율 */
  duckRatio: number;
  fadeOutSec: number;
  fadeInSec: number;
  /** 만들 때의 음질(초당 표본 수) */
  sampleRate: number;
  /** 곡마다 크기를 고르게 맞추는 목표(평균 크기)와 넘지 않을 최댓값 */
  loudness: number;
  peak: number;
  instruments: Record<string, InstrumentDef>;
  /** 타악기는 효과음과 같은 방식으로 정의한다 */
  drums: Record<string, SoundLayer[]>;
  tracks: Record<string, TrackDef>;
  /** 첫 화면의 곡 */
  home: string;
  /** 보스전의 곡과, 예고음이 끝나기를 기다리는 시간(초) */
  boss: string;
  bossDelaySec: number;
  /** 보스를 쓰러뜨린 뒤 다음 풍경의 곡이 나올 때까지(초) */
  nextDelaySec: number;
}
