import type { EnemyRole, SpawnDef } from './types.js';

const allRoles: EnemyRole[] = ['rusher', 'weaver', 'gunner'];

/** 시간 기준 난이도 곡선. 처음부터 쏘는 적(gunner)과 돌진하는 엘리트가 섞여 나온다. 실제로 나올 적은 풍경의 출연표가 정한다. */
export const spawn: SpawnDef = {
  opening: ['gunner', 'rusher', 'weaver', 'rusher', 'gunner'],
  phases: [
    { fromSec: 0, interval: 1.1, hpMul: 0.8, speedMul: 1.0, weights: { rusher: 3, weaver: 1, gunner: 1.5 }, elites: ['rusher'], eliteEverySec: 16, maxHolders: 2 },
    { fromSec: 30, interval: 1.0, hpMul: 1.2, speedMul: 1.05, weights: { rusher: 3, weaver: 2, gunner: 1.5 }, elites: ['rusher', 'weaver'], eliteEverySec: 22, maxHolders: 3 },
    { fromSec: 60, interval: 0.8, hpMul: 1.8, speedMul: 1.1, weights: { rusher: 3, weaver: 2, gunner: 1.5 }, elites: allRoles, eliteEverySec: 26, maxHolders: 4 },
    { fromSec: 120, interval: 0.6, hpMul: 1.8, speedMul: 1.15, weights: { rusher: 3, weaver: 2, gunner: 1.5 }, elites: allRoles, eliteEverySec: 20, maxHolders: 10 },
  ],
  late: { everySec: 30, hpMul: 1.3 },
  intervalScale: 1,
  hpScale: 1.1,
  speedScale: 1,
  spreadTries: 6,
  edgePadding: 24,
  maxHolders: 4,
};
