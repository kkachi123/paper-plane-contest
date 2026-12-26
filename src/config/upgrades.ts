import { badges } from './badges.js';
import type { EnhanceRule, GoldDef, ShowKind, UpgradeDef, UpgradeStep } from './types.js';

export const gold: GoldDef = { scale: 1 };

/** 실패할 때마다 처음 확률의 1/10씩 오르고, (1.5 ÷ 처음 확률)번째에는 반드시 성공한다. 파괴와 하락은 없다. */
export const enhanceRule: EnhanceRule = { failBonus: 0.1, sureAfter: 1.5 };

/** 한 구간의 단계들. 확률은 %로 적는다. gain은 단계마다 오르는 양 */
const zone = (show: ShowKind, gain: number, percents: number[], costs: number[]): UpgradeStep[] => percents.map((p, i) => ({ chance: p / 100, cost: costs[i], show, gain }));

/** 20단계 강화가 함께 쓰는 표. 구간이 바뀔 때 확률이 크게 떨어지고 연출도 바뀐다 */
const twenty = (gain: number): UpgradeStep[] => [
  ...zone('fold', gain, [100, 95, 90, 85, 80], [50, 70, 100, 140, 190]),
  ...zone('hammer', gain, [70, 62, 54, 47, 40], [260, 340, 440, 560, 700]),
  ...zone('parts', gain, [33, 27, 22, 18, 15], [850, 1000, 1200, 1400, 1600]),
  ...zone('fusion', gain, [12, 9, 7, 5, 3], [1900, 2200, 2500, 2800, 3200]),
];

/** 탄 피해만 이어지는 21~30단계. 10,000m로 가는 마지막 길이라 한 단계의 효과도 크다 */
const beyond = zone('fusion', 0.5, [3, 3, 3, 3, 3, 2.5, 2.5, 2, 2, 2], [3500, 3700, 3900, 4100, 4300, 4500, 4700, 4900, 5100, 5300]);

/** 체력은 한 단계의 효과가 커서 5단계까지만 두고 표도 따로 쓴다 */
const armor: UpgradeStep[] = [
  ...zone('fold', 1, [80], [200]),
  ...zone('hammer', 1, [62, 45], [400, 800]),
  ...zone('parts', 1, [28], [1600]),
  ...zone('fusion', 1, [12], [3200]),
];

/** 판이 끝난 뒤 골드로 하는 영구 강화. 새 강화는 항목만 추가한다(stat은 PlayerStats의 능력치 이름, 화면에는 5개까지 보인다). */
export const upgrades: UpgradeDef[] = [
  { id: 'power', badge: badges.crispPaper, name: '빳빳한 종이', effect: '탄 피해', unit: 'percent', stat: 'damageMul', steps: [...twenty(0.1), ...beyond] },
  { id: 'rate', badge: badges.rubberBand, name: '쌩쌩 고무줄', effect: '연사 속도', unit: 'percent', stat: 'fireRateMul', steps: twenty(0.06) },
  { id: 'armor', badge: badges.thickPaper, name: '두꺼운 종이', effect: '시작 체력', unit: 'count', stat: 'bonusMaxHp', steps: armor },
  { id: 'magnet', badge: badges.magnet, name: '클립 자석', effect: '골드 획득', unit: 'percent', stat: 'goldMul', steps: twenty(0.1) },
  { id: 'study', badge: badges.book, name: '접기 교본', effect: '경험치 획득', unit: 'percent', stat: 'xpMul', steps: twenty(0.1) },
];
