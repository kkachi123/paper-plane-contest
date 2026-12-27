/** 스킬, 부품, 영구 강화, 비행기 능력이 올려 주는 한 판짜리 능력치. 판이 시작될 때마다 새로 만든다. */
export class PlayerStats {
  damageMul = 1;
  fireRateMul = 1;
  goldMul = 1;
  xpMul = 1;
  bonusMaxHp = 0;
  /** 맞은 뒤 무적 시간과 질주 시간에 더하는 초 */
  bonusInvincibleSec = 0;
  bonusDashSec = 0;
  /** 적을 느려지게 하는 시간의 배율과, 느려진 적이 더 받는 피해 */
  chillSecMul = 1;
  bonusWeak = 0;
  /** 레벨업 때 더 나오는 카드 수 */
  bonusCards = 0;
}

/** 스킬과 강화가 데이터에서 고를 수 있는 능력치 이름. */
export type StatKey = keyof PlayerStats;

export const isStatKey = (k: string): k is StatKey => k in new PlayerStats();
