import { badges } from './badges.js';
import type { GoldDef, UpgradeDef } from './types.js';

export const gold: GoldDef = { scale: 1 };

/** 판이 끝난 뒤 골드로 사는 영구 강화. 새 강화는 항목만 추가한다(stat은 PlayerStats의 능력치 이름). */
export const upgrades: UpgradeDef[] = [
  { id: 'power', badge: badges.crispPaper, name: '빳빳한 종이', desc: '탄 피해 +10%', stat: 'damageMul', perLevel: 0.1, maxLevel: 10, cost: 50, costGrowth: 1.5 },
  { id: 'armor', badge: badges.thickPaper, name: '두꺼운 종이', desc: '시작 체력 +1', stat: 'bonusMaxHp', perLevel: 1, maxLevel: 3, cost: 200, costGrowth: 2 },
  { id: 'magnet', badge: badges.magnet, name: '클립 자석', desc: '골드 획득 +10%', stat: 'goldMul', perLevel: 0.1, maxLevel: 10, cost: 80, costGrowth: 1.5 },
  { id: 'study', badge: badges.book, name: '접기 교본', desc: '경험치 획득 +10%', stat: 'xpMul', perLevel: 0.1, maxLevel: 5, cost: 100, costGrowth: 1.6 },
];
