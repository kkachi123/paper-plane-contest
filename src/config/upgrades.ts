import { badges } from './badges.js';
import type { EnhanceRule, GoldDef, ShowKind, UpgradeDef, UpgradeStep } from './types.js';

export const gold: GoldDef = { scale: 1 };

/** 실패할 때마다 처음 확률의 1/10씩 오르고, (1.5 ÷ 처음 확률)번째에는 반드시 성공한다. 파괴와 하락은 없다. */
export const enhanceRule: EnhanceRule = { failBonus: 0.1, sureAfter: 1.5 };

/** 한 구간의 단계들. 확률은 %로 적는다 */
const zone = (show: ShowKind, percents: number[], costs: number[]): UpgradeStep[] => percents.map((p, i) => ({ chance: p / 100, cost: costs[i], show }));

/** 20단계 강화가 함께 쓰는 표. 구간이 바뀔 때 확률이 크게 떨어지고 연출도 바뀐다 */
const twenty: UpgradeStep[] = [
  ...zone('fold', [100, 95, 90, 85, 80], [50, 70, 100, 140, 190]),
  ...zone('hammer', [70, 62, 54, 47, 40], [260, 340, 440, 560, 700]),
  ...zone('parts', [33, 27, 22, 18, 15], [850, 1000, 1200, 1400, 1600]),
  ...zone('fusion', [12, 9, 7, 5, 3], [1900, 2200, 2500, 2800, 3200]),
];

/** 체력은 한 단계의 효과가 커서 5단계까지만 두고 표도 따로 쓴다 */
const armor: UpgradeStep[] = [
  ...zone('fold', [80], [200]),
  ...zone('hammer', [62, 45], [400, 800]),
  ...zone('parts', [28], [1600]),
  ...zone('fusion', [12], [3200]),
];

/** 판이 끝난 뒤 골드로 하는 영구 강화. 새 강화는 항목만 추가한다(stat은 PlayerStats의 능력치 이름). */
export const upgrades: UpgradeDef[] = [
  { id: 'power', badge: badges.crispPaper, name: '빳빳한 종이', effect: '탄 피해', unit: 'percent', stat: 'damageMul', perLevel: 0.1, steps: twenty },
  { id: 'armor', badge: badges.thickPaper, name: '두꺼운 종이', effect: '시작 체력', unit: 'count', stat: 'bonusMaxHp', perLevel: 1, steps: armor },
  { id: 'magnet', badge: badges.magnet, name: '클립 자석', effect: '골드 획득', unit: 'percent', stat: 'goldMul', perLevel: 0.1, steps: twenty },
  { id: 'study', badge: badges.book, name: '접기 교본', effect: '경험치 획득', unit: 'percent', stat: 'xpMul', perLevel: 0.1, steps: twenty },
];
