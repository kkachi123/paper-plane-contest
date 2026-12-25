import type { EliteDef, EnemyRole } from './types.js';

/** 쏘지 않는 엘리트의 움직임: 위쪽에서 좌우로 오가다 주기적으로 경고 후 돌진. 두 역할이 같은 값을 쓴다. */
const charge: Record<string, number> = {
  stopY: 130,
  sway: 70,
  swayFrequency: 0.3,
  chargeEverySec: 2.2,
  windupSec: 0.7,
  chargeSpeed: 380,
  returnSpeed: 170,
  bottomMargin: 40,
};

const big = { title: '엘리트', hpMul: 5, xpMul: 5, goldMul: 6 };

/** 역할별 엘리트. 지금 풍경의 적에 배율을 덧씌우고, 아래로 지나가지 않는 이동으로 바꾼다. */
export const elites: Record<EnemyRole, EliteDef> = {
  rusher: { ...big, radiusMul: 1.6, move: 'holdCharge', moveParams: charge },
  weaver: { ...big, radiusMul: 1.6, move: 'holdCharge', moveParams: charge },
  gunner: { ...big, radiusMul: 1.5, move: 'hold', moveParams: { stopY: 120, sway: 50, swayFrequency: 0.2 } },
};
