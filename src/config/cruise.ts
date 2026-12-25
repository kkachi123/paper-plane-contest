import type { CruiseDef } from './types.js';

/** 나는 속도. 맵이 지나가는 빠르기와 거리(m)에 함께 걸린다. 적과 탄의 속도는 그대로다. */
export const cruise: CruiseDef = {
  perLevel: 0.03,
  maxMul: 1.6,
  dash: { sec: 1, boost: 2.6 },
  wind: { perEvolution: 0.11, dash: 1 },
};
