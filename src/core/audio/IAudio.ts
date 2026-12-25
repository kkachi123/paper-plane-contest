/** 소리 계약. 게임은 id만 알고 어떻게 소리를 내는지는 모른다. */
export interface IAudio {
  play(id: string): void;
}

/** 소리 한 겹. 여러 겹을 겹치거나 at으로 어긋나게 놓아 효과음 하나를 만든다. */
export interface SoundLayer {
  wave: OscillatorType | 'noise';
  /** 시작 높이(Hz). noise면 걸러 낼 가운데 높이 */
  from: number;
  /** 끝 높이(Hz). 없으면 그대로 */
  to?: number;
  sec: number;
  gain: number;
  /** 늦게 시작하는 시간(초) */
  at?: number;
}

export interface SoundDef {
  layers: SoundLayer[];
  /** 같은 소리가 겹쳐 시끄러워지지 않게 두는 최소 간격(초) */
  minGapSec?: number;
}

export interface SoundConfig {
  /** 전체 크기(0~1). 0이면 끔 */
  volume: number;
  sounds: Record<string, SoundDef>;
}
