import type { HeatRuleDef, HeatStepDef } from './types.js';

/** 첫 단계: 원래 세기 */
const first: HeatStepDef = { bulletSpeedMul: 1, fireRateMul: 1, chargeRateMul: 1, moveMul: 1, bosses: 1, lateGuns: false };

/**
 * 멀리 갈수록 적이 거세지는 규칙. 맵 everyMaps곳을 지날 때마다 한 단계씩 오른다. 맵 가짓수와는 상관없다.
 * 표의 n번째가 n단계이고, 표가 끝나면 마지막 줄에 beyond를 단계마다 더해 cap까지 올린다.
 * 맞았을 때의 피해는 올리지 않는다(시작 체력이 적어 한 번의 실수가 너무 커진다).
 */
export const heat: HeatRuleDef = {
  everyMaps: 6,
  table: [
    first,
    { bulletSpeedMul: 1.15, fireRateMul: 1.1, chargeRateMul: 1.3, moveMul: 1, bosses: 1, lateGuns: true },
    { bulletSpeedMul: 1.25, fireRateMul: 1.2, chargeRateMul: 1.5, moveMul: 1, bosses: 2, lateGuns: true },
  ],
  beyond: { bulletSpeedMul: 0.1, fireRateMul: 0.1, chargeRateMul: 0.2, moveMul: 0 },
  cap: { bulletSpeedMul: 1.6, fireRateMul: 1.6, chargeRateMul: 2.2, moveMul: 1 },
};
