import type { SpawnDef } from './types.js';

const allElites = ['elitePigeon', 'eliteBee', 'eliteStormCloud'];

/** 시간 기준 난이도 곡선. 처음부터 쏘는 적(먹구름)과 돌진하는 적(엘리트)이 섞여 나온다. */
export const spawn: SpawnDef = {
  opening: ['stormCloud', 'pigeon', 'bee', 'pigeon', 'stormCloud'],
  phases: [
    { fromSec: 0, interval: 1.1, hpMul: 0.8, speedMul: 1.0, weights: { pigeon: 3, bee: 1, stormCloud: 1.5 }, elites: ['elitePigeon'], eliteEverySec: 16, maxHolders: 2 },
    { fromSec: 30, interval: 1.0, hpMul: 1.2, speedMul: 1.05, weights: { pigeon: 3, bee: 2, stormCloud: 1.5 }, elites: ['elitePigeon', 'eliteBee'], eliteEverySec: 22, maxHolders: 3 },
    { fromSec: 60, interval: 0.8, hpMul: 1.8, speedMul: 1.1, weights: { pigeon: 3, bee: 2, stormCloud: 1.5 }, elites: allElites, eliteEverySec: 26, maxHolders: 4 },
    { fromSec: 120, interval: 0.6, hpMul: 1.8, speedMul: 1.15, weights: { pigeon: 3, bee: 2, stormCloud: 1.5 }, elites: allElites, eliteEverySec: 20, maxHolders: 10 },
  ],
  late: { everySec: 30, hpMul: 1.3 },
  intervalScale: 1,
  hpScale: 1,
  spreadTries: 6,
  edgePadding: 24,
  maxHolders: 4,
};
