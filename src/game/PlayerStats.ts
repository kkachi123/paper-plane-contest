/** 스킬이 올려 주는 한 판짜리 능력치. 판이 시작될 때마다 새로 만든다. */
export class PlayerStats {
  damageMul = 1;
  fireRateMul = 1;
  bonusMaxHp = 0;
}

/** statBoost 스킬이 바꿀 수 있는 배율 이름. */
export type StatKey = 'damageMul' | 'fireRateMul';

export const isStatKey = (k: string): k is StatKey => k === 'damageMul' || k === 'fireRateMul';
