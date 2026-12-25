import type { SpawnDef } from './types.js';

export const spawn: SpawnDef = {
  startInterval: 1.2,
  minInterval: 0.45,
  rampSec: 120,
  hpGrowthPerMin: 0.6,
  speedGrowthPerMin: 0.25,
  edgePadding: 24,
  table: [{ enemyId: 'paperBall', weight: 1, fromSec: 0 }],
};
