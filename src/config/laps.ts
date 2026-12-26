import type { LapDef, LapRuleDef } from './types.js';

/** 첫 바퀴: 원래 세기 */
const first: LapDef = { bulletSpeedMul: 1, fireRateMul: 1, chargeRateMul: 1, bosses: 1, lateGuns: false };

/**
 * 지구를 돌 때마다 더해지는 것. 표의 n번째가 n바퀴째이고, 표가 끝나면 마지막 줄에 beyond를 바퀴마다 더해 cap까지 올린다.
 * 맞았을 때의 피해는 올리지 않는다(시작 체력이 적어 한 번의 실수가 너무 커진다).
 */
export const laps: LapRuleDef = {
  table: [
    first,
    { bulletSpeedMul: 1.15, fireRateMul: 1.1, chargeRateMul: 1.3, bosses: 1, lateGuns: true },
    { bulletSpeedMul: 1.25, fireRateMul: 1.2, chargeRateMul: 1.5, bosses: 2, lateGuns: true },
  ],
  beyond: { bulletSpeedMul: 0.1, fireRateMul: 0.1, chargeRateMul: 0.2 },
  cap: { bulletSpeedMul: 1.6, fireRateMul: 1.6, chargeRateMul: 2.2 },
};
