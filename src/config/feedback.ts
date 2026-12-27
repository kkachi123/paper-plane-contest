import type { Cue } from '../core/feedback/CuePlayer.js';

/** 순간을 느리게 해서 묵직하게 만드는 값. scale은 시간 배율(0에 가까울수록 멈춘 듯하다). */
export interface SlowDef {
  sec: number;
  scale: number;
}

/** 손맛 한 묶음: 소리, 진동(ms), 느려짐. */
export interface FeedbackCue extends Cue {
  slow?: SlowDef;
}

export type FeedbackMoment = 'launch' | 'hit' | 'kill' | 'eliteKill' | 'bossKill' | 'bossWarn' | 'hurt' | 'crash' | 'levelUp' | 'dash' | 'bombFire' | 'explode' | 'gust' | 'dashWave' | 'evolve' | 'arrive' | 'item' | 'dexAdded' | 'surge' | 'guard' | 'firework' | 'zap' | 'ice' | 'water' | 'rain' | 'swing' | 'ultimate' | 'build' | 'revive' | 'sweep' | 'momentumUp' | 'momentum' | 'momentumLost';

/** 판에서 벌어지는 순간마다 어떤 손맛을 줄지 정한 표. */
export const feedback: Record<FeedbackMoment, FeedbackCue> = {
  launch: { sound: 'launch', buzz: [25] },
  hit: { sound: 'hit' },
  kill: { sound: 'kill' },
  eliteKill: { sound: 'eliteKill', buzz: [45], slow: { sec: 0.09, scale: 0.08 } },
  bossKill: { sound: 'bossKill', buzz: [90, 50, 160], slow: { sec: 0.7, scale: 0.18 } },
  bossWarn: { sound: 'bossWarn', buzz: [60, 80, 60] },
  hurt: { sound: 'hurt', buzz: [70], slow: { sec: 0.1, scale: 0.1 } },
  crash: { sound: 'crash', buzz: [60, 40, 120] },
  levelUp: { sound: 'levelUp', buzz: [20] },
  dash: { sound: 'launch', buzz: [18] },
  bombFire: { sound: 'bombFire', buzz: [20] },
  explode: { sound: 'explode', buzz: [50], slow: { sec: 0.07, scale: 0.15 } },
  gust: { sound: 'spin' },
  dashWave: { sound: 'explode', buzz: [35] },
  evolve: { sound: 'evolve', buzz: [30, 30, 60], slow: { sec: 0.45, scale: 0.3 } },
  arrive: { sound: 'arrive' },
  item: { sound: 'item', buzz: [20] },
  dexAdded: { sound: 'dexAdded', buzz: [12] },
  surge: { sound: 'surge', buzz: [30, 20, 60] },
  guard: { sound: 'guard', buzz: [40], slow: { sec: 0.1, scale: 0.15 } },
  firework: { sound: 'firework', buzz: [40, 30, 40, 30, 60] },
  zap: { sound: 'zap' },
  ice: { sound: 'shatter' },
  water: { sound: 'splash' },
  rain: { sound: 'drip' },
  swing: { sound: 'swing' },
  ultimate: { sound: 'ultimate', buzz: [30, 30, 90], slow: { sec: 0.25, scale: 0.25 } },
  sweep: { sound: 'sweep', buzz: [18] },
  momentumUp: { sound: 'momentumUp', buzz: [16, 16, 24] },
  momentumLost: { sound: 'momentumLost' },
  momentum: { sound: 'surge', buzz: [20, 20, 40] },
  build: { sound: 'evolve', buzz: [40, 30, 80], slow: { sec: 0.35, scale: 0.3 } },
  revive: { sound: 'revive', buzz: [80, 40, 160], slow: { sec: 0.6, scale: 0.15 } },
};

export type UiMoment = 'tap' | 'start' | 'open' | 'close' | 'step' | 'limit' | 'switchOn' | 'switchOff' | 'warn' | 'cards' | 'pick' | 'count' | 'resume' | 'deny' | 'wear' | 'bought' | 'fold' | 'press' | 'clang' | 'clank' | 'suspense' | 'enhanceOk' | 'enhanceGrand' | 'enhanceFail' | 'finish' | 'record' | 'pokeYelp' | 'pokeGrump' | 'pokeSpin' | 'pokeFall' | 'pokeBoing' | 'pokeThrow' | 'bookOut' | 'bookIn' | 'pageTurn';

/** 판 밖에서 화면을 만질 때와 창이 바뀔 때의 신호. */
export const uiFeedback: Record<UiMoment, Cue> = {
  tap: { sound: 'tap', buzz: [8] },
  start: { sound: 'start', buzz: [15] },
  open: { sound: 'open', buzz: [8] },
  close: { sound: 'close', buzz: [8] },
  step: { sound: 'step', buzz: [8] },
  limit: { sound: 'deny' },
  switchOn: { sound: 'switchOn', buzz: [12] },
  switchOff: { sound: 'switchOff' },
  warn: { sound: 'warn', buzz: [20, 40, 20] },
  cards: { sound: 'cards' },
  pick: { sound: 'pick', buzz: [15] },
  count: { sound: 'count' },
  resume: { sound: 'resume', buzz: [15] },
  deny: { sound: 'deny' },
  wear: { sound: 'wear', buzz: [12] },
  bought: { sound: 'enhanceOk', buzz: [20, 30, 40] },
  fold: { sound: 'fold', buzz: [8] },
  press: { sound: 'press', buzz: [30] },
  clang: { sound: 'clang', buzz: [35] },
  clank: { sound: 'clank', buzz: [20] },
  suspense: { sound: 'suspense', buzz: [15, 60, 15, 60, 15] },
  enhanceOk: { sound: 'enhanceOk', buzz: [30, 40, 70] },
  enhanceGrand: { sound: 'enhanceGrand', buzz: [60, 40, 60, 40, 200] },
  enhanceFail: { sound: 'enhanceFail', buzz: [15] },
  finish: { sound: 'finish' },
  record: { sound: 'record', buzz: [30, 40, 30, 40, 80] },
  pokeYelp: { sound: 'yelp', buzz: [12] },
  pokeGrump: { sound: 'grump', buzz: [10, 30, 10, 30, 10] },
  pokeSpin: { sound: 'spin', buzz: [12] },
  pokeFall: { sound: 'fall', buzz: [8, 220, 30] },
  pokeBoing: { sound: 'boing', buzz: [12] },
  pokeThrow: { sound: 'launch', buzz: [12] },
  bookOut: { sound: 'bookOut', buzz: [12] },
  bookIn: { sound: 'bookIn', buzz: [18] },
  pageTurn: { sound: 'pageTurn', buzz: [6] },
};
