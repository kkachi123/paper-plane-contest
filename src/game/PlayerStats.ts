/** 스킬, 진화, 영구 강화가 올려 주는 한 판짜리 능력치. 판이 시작될 때마다 새로 만든다. */
export class PlayerStats {
  damageMul = 1;
  fireRateMul = 1;
  goldMul = 1;
  xpMul = 1;
  bonusMaxHp = 0;
}

/** 스킬과 강화가 데이터에서 고를 수 있는 능력치 이름. */
export type StatKey = keyof PlayerStats;

export const isStatKey = (k: string): k is StatKey => k in new PlayerStats();
