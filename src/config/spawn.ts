import type { SpawnDef } from './types.js';

const allElites = ['elitePigeon', 'eliteBee', 'eliteStormCloud'];

/** 시간 기준 난이도 곡선(계획서의 표와 같다). */
export const spawn: SpawnDef = {
  approach: { depth: 640, speed: 520, slowZone: 220 },
  phases: [
    { fromSec: 0, interval: 1.2, hpMul: 1.0, speedMul: 1.0, weights: { pigeon: 1 }, elites: [], eliteEverySec: 0 },
    { fromSec: 30, interval: 1.0, hpMul: 1.3, speedMul: 1.05, weights: { pigeon: 3, bee: 2 }, elites: [], eliteEverySec: 0 },
    { fromSec: 60, interval: 0.8, hpMul: 1.8, speedMul: 1.1, weights: { pigeon: 3, bee: 2, stormCloud: 1 }, elites: allElites, eliteEverySec: 30 },
    { fromSec: 120, interval: 0.6, hpMul: 1.8, speedMul: 1.15, weights: { pigeon: 3, bee: 2, stormCloud: 1.5 }, elites: allElites, eliteEverySec: 20 },
  ],
  late: { everySec: 30, hpMul: 1.3 },
  intervalScale: 1,
  hpScale: 1,
  edgePadding: 24,
  maxHolders: 4,
};
