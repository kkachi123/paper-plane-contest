import type { CruiseDef } from './types.js';

/** 나는 속도. 맵이 지나가는 빠르기와 거리(m)에 함께 걸린다. 레벨이 오르는 한 끝없이 빨라지고, 적과 탄의 속도는 그대로다. */
export const cruise: CruiseDef = {
  perLevel: 0.03,
  dash: { sec: 1, boost: 2.6 },
  settleSec: 0.35,
  wind: { perPart: 0.11, dash: 1 },
};
