/** 스킬, 부품, 영구 강화, 비행기 능력이 올려 주는 한 판짜리 능력치. 판이 시작될 때마다 새로 만든다. */
export class PlayerStats {
    constructor() {
        this.damageMul = 1;
        this.fireRateMul = 1;
        this.goldMul = 1;
        this.xpMul = 1;
        this.bonusMaxHp = 0;
        /** 맞은 뒤 무적 시간과 질주 시간에 더하는 초 */
        this.bonusInvincibleSec = 0;
        this.bonusDashSec = 0;
        /** 적을 느려지게 하는 시간의 배율과, 느려진 적이 더 받는 피해 */
        this.chillSecMul = 1;
        this.bonusWeak = 0;
        /** 레벨업 때 더 나오는 카드 수 */
        this.bonusCards = 0;
    }
}
export const isStatKey = (k) => k in new PlayerStats();
