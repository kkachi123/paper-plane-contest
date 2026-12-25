import type { FxDef, HitDef, ShotDef } from './types.js';

export const hit: HitDef = {
  enemyFlashSec: 0.08,
  playerBlinkSec: 0.12,
};

export const fx: FxDef = {
  scraps: 9,
  eliteScraps: 26,
  sparks: 3,
  spark: '#ffb02e',
  smoke: '#5b6474',
  paper: '#ffffff',
  shakeFade: 3,
  eliteShake: 1,
  hitShake: 0.8,
};

/** 탄 모양 목록. 무기와 스킬은 id로 고른다. */
export const shots: Record<string, ShotDef> = {
  paperShot: { color: '#ffb02e', core: '#fff6d8', minSize: 4.5, stretch: 2.8, glow: 6.5 },
  shard: { color: '#ffd76a', core: '#fffbe8', minSize: 3.6, stretch: 1.8, glow: 5 },
  missile: { color: '#ff5d73', core: '#ffe9ec', minSize: 6, stretch: 2.8, glow: 6.5 },
  lightning: { color: '#ffe23f', core: '#e4215c', minSize: 6, stretch: 1.4, glow: 5.5 },
};
