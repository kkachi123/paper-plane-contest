import type { HitDef, ScoreDef } from './types.js';

export const score: ScoreDef = {
  perSecond: 1,
};

export const hit: HitDef = {
  enemyFlashSec: 0.08,
  playerBlinkSec: 0.12,
  playerBlinkAlpha: 0.5,
  eliteOutlineGap: 4,
  eliteOutlineWidth: 3,
  alertText: '!',
  alertSize: 26,
  alertGap: 8,
};
