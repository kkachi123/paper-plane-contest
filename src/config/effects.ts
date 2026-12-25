import { look } from './look.js';
import type { FxDef, HitDef, ShotDef, StageDef } from './types.js';

export const hit: HitDef = {
  enemyFlashSec: 0.08,
  playerBlinkSec: 0.12,
  playerBlinkAlpha: 0.4,
};

export const fx: FxDef = {
  kill: {
    normal: { scraps: 7, rings: 1, shake: 0 },
    elite: { scraps: 22, rings: 2, shake: 1 },
    boss: { scraps: 70, rings: 4, shake: 1.8 },
  },
  /** 쏠 때 비행기 앞의 섬광 */
  muzzle: { glow: 22, flare: 15, sec: 0.08, ahead: 20 },
  /** 맞을 때: 번짐, 고리, 탄이 온 쪽으로 튀는 불꽃 */
  hit: { glow: 24, glowSec: 0.12, ring: 19, ringSec: 0.2, streaks: 6, streakSpeed: 210, streakSize: 4, streakSec: 0.24, spread: 2.2 },
  /** 화면에 이만큼 쌓이면 명중 불꽃을 줄인다(느려지는 것을 막는다) */
  busy: 220,
  spark: '#ffb02e',
  smoke: '#5b6474',
  paper: '#ffffff',
  coin: '#ffcf3f',
  maxCoins: 9,
  shakeFade: 3,
  hitShake: 0.8,
};

/** 보기 편하게 조절하는 값. */
export const stage: StageDef = {
  veil: 0.3,
  dangerScale: 1.5,
};

/** 탄 모양 목록. 무기와 스킬은 id로 고른다. 빨강은 적의 탄에만 쓴다. */
export const shots: Record<string, ShotDef> = {
  paperShot: { color: '#ff8a00', light: '#ffe08a', size: 1, tail: 60 },
  pierceShot: { color: '#0aa38c', light: '#b6f7e6', size: 1, tail: 74 },
  shard: { color: '#ffb300', light: '#fff0b0', size: 0.72, tail: 32 },
  missile: { color: '#7a4be0', light: '#dccbff', size: 1.15, tail: 64 },
  lightning: { color: look.colors.danger, light: '#ffffff', size: 1, tail: 34 },
};
