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
  sparks: 3,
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

/** 내가 쏘는 탄 모양 목록. 무기와 스킬은 id로 고른다. 적의 탄은 색을 따르지 않고 look.colors.danger로 통일한다. */
export const shots: Record<string, ShotDef> = {
  paperShot: { color: '#ff9d1e', core: '#fff6d8', minSize: 4, stretch: 2.8 },
  shard: { color: '#ffb84d', core: '#fffbe8', minSize: 2.8, stretch: 1.8 },
  missile: { color: '#7a4be0', core: '#efe6ff', minSize: 4.6, stretch: 2.4 },
  lightning: { color: '#f0143c', core: '#ffffff', minSize: 5, stretch: 1 },
};
