import type { EnemyRole, SpawnDef } from './types.js';

const allRoles: EnemyRole[] = ['rusher', 'weaver', 'gunner'];

/**
 * 적이 나오는 빠르기와 종류는 시간을, 체력은 몇 번째 맵인지를 따른다. 체력까지 시간을 따르면 빨리 날수록 약한 적만 만난다.
 * 처음부터 쏘는 적(gunner)과 돌진하는 엘리트가 섞여 나온다. 실제로 나올 적은 풍경의 출연표가 정한다.
 */
export const spawn: SpawnDef = {
  opening: ['gunner', 'rusher', 'weaver', 'rusher', 'gunner'],
  phases: [
    { fromSec: 0, interval: 1.1, speedMul: 1.0, weights: { rusher: 3, weaver: 1, gunner: 1.5 }, elites: ['rusher'], eliteEverySec: 16, maxHolders: 2 },
    { fromSec: 30, interval: 1.0, speedMul: 1.05, weights: { rusher: 3, weaver: 2, gunner: 1.5 }, elites: ['rusher', 'weaver'], eliteEverySec: 22, maxHolders: 3 },
    { fromSec: 60, interval: 0.8, speedMul: 1.1, weights: { rusher: 3, weaver: 2, gunner: 1.5 }, elites: allRoles, eliteEverySec: 26, maxHolders: 4 },
    { fromSec: 120, interval: 0.6, speedMul: 1.15, weights: { rusher: 3, weaver: 2, gunner: 1.5 }, elites: allRoles, eliteEverySec: 20, maxHolders: 10 },
  ],
  // 첫 맵의 100배(80)에서 멈춘다. 다 키운 비행기가 끝까지 몇 대 만에 잡을 수 있는 세기다
  hpByMap: { table: [0.8, 1.4, 2, 2.7, 3.7, 5, 6.6, 8.3, 10, 12.5, 15, 18], beyond: 1.2, cap: 80 },
  intervalScale: 1,
  hpScale: 1,
  speedScale: 1,
  spreadTries: 6,
  edgePadding: 24,
  maxHolders: 4,
};
