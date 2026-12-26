import { badges } from './badges.js';
import type { FusionDef, SkillDef, SkillRuleDef } from './types.js';

/** 칸을 쓰는 스킬은 slots개까지만 가진다. 다시 뽑기는 한 판에 rerolls번, 짝이 되는 스킬은 partnerWeight배 자주 나온다. */
export const skillRule: SkillRuleDef = { slots: 4, rerolls: 2, partnerWeight: 3 };

/**
 * 스킬 목록. 새 스킬은 항목을 추가하고, 새 동작이 필요할 때만 kind 구현을 하나 등록한다.
 * 끝까지 올린 스킬은 카드로 나오지 않는다. 화력 강화만 끝이 없고 칸도 쓰지 않아 언제나 고를 것이 남는다.
 */
export const skills: SkillDef[] = [
  { id: 'power', badge: badges.flame, kind: 'statBoost', type: 'stat', name: '화력 강화', desc: '탄 피해 +20%', maxLevel: Infinity, slotless: true, params: { stat: 'damageMul', perLevel: 0.2 } },
  { id: 'rapid', badge: badges.rapid, kind: 'statBoost', type: 'stat', name: '속사', desc: '연사 속도 +25%', maxLevel: 3, params: { stat: 'fireRateMul', perLevel: 0.25 } },
  { id: 'multi', badge: badges.fan, kind: 'multiShot', type: 'projectile', name: '멀티샷', desc: '탄 +1발, 부채꼴로 퍼짐', maxLevel: 3, params: { spreadDeg: 11 } },
  { id: 'pierce', badge: badges.pierce, kind: 'pierce', type: 'projectile', name: '관통탄', desc: '적을 1명 더 관통', maxLevel: 3, params: { perLevel: 1, shape: 'pierceShot' } },
  { id: 'split', badge: badges.split, kind: 'split', type: 'projectile', name: '분열탄', desc: '맞히면 작은 탄으로 갈라짐', maxLevel: 3, params: { baseCount: 1, damageRatio: 0.5, radiusRatio: 0.6, speed: 380, spreadDeg: 70, shape: 'shard' } },
  { id: 'ice', badge: badges.ice, kind: 'ice', type: 'projectile', name: '얼음탄', desc: '맞은 적이 느려지고 더 아파함', maxLevel: 3, params: { sec: 1.4, slow: 0.25, slowPerLevel: 0.1, weak: 0.1, weakPerLevel: 0.1, shape: 'iceShot' } },
  { id: 'orbit', badge: badges.orbit, kind: 'orbit', type: 'weapon', name: '회전 구체', desc: '비행기 둘레를 도는 구체 +1개', maxLevel: 3, params: { distance: 46, angularSpeed: 3.4, damage: 10, orbRadius: 8, hitCooldown: 0.35 } },
  { id: 'homing', badge: badges.missile, kind: 'homing', type: 'weapon', name: '유도 미사일', desc: '적을 쫓는 미사일 +1발', maxLevel: 3, params: { interval: 2, speed: 280, turnRate: 5, damage: 25, radius: 6, spreadDeg: 40, shape: 'missile' } },
  { id: 'lightning', badge: badges.lightning, kind: 'lightning', type: 'weapon', name: '번개', desc: '가까운 적에게 번개 +1줄기', maxLevel: 3, params: { interval: 1.6, damage: 32 } },
  { id: 'boomerang', badge: badges.boomerang, kind: 'boomerang', type: 'weapon', name: '부메랑', desc: '날아갔다 돌아오는 부메랑 +1개', maxLevel: 3, params: { interval: 2.2, damage: 20, radius: 13, speed: 430, range: 330, spreadDeg: 24, shape: 'boomerang' } },
  { id: 'tornado', badge: badges.tornado, kind: 'tornado', type: 'weapon', name: '회오리', desc: '천천히 나아가며 계속 때림', maxLevel: 3, params: { interval: 3.4, damage: 9, damagePerLevel: 3, radius: 20, radiusPerLevel: 5, speed: 105, sway: 70, swaySpeed: 2.6, hitEverySec: 0.25, shape: 'tornado' } },
];

/**
 * 합체 목록. from을 모두 가지고 하나라도 최대 단계면 카드로 나온다.
 * 합체하면 재료가 모두 최대 단계가 되어 한 칸으로 합쳐지고, 그 위에 아래의 효과가 얹힌다.
 */
export const fusions: FusionDef[] = [
  { id: 'storm', from: ['multi', 'rapid'], badge: badges.storm, kind: 'storm', type: 'fusion', name: '종이 폭풍', desc: '넓은 부채꼴로 쉬지 않고 쏨', maxLevel: 1, params: { sides: 2, fromDeg: 34, stepDeg: 14, fireRate: 0.4 } },
  { id: 'thunderSpear', from: ['pierce', 'lightning'], badge: badges.thunderSpear, kind: 'thunderSpear', type: 'fusion', name: '번개 창', desc: '뚫은 적에서 옆으로 번개가 번짐', maxLevel: 1, params: { gapSec: 0.12, jumps: 3, reach: 150, damageRatio: 1, shotShape: 'spear' } },
  { id: 'snowBurst', from: ['split', 'ice'], badge: badges.snowBurst, kind: 'snowBurst', type: 'fusion', name: '눈꽃탄', desc: '맞히면 눈꽃이 터져 둘레를 얼림', maxLevel: 1, params: { gapSec: 0.14, count: 6, speed: 300, radius: 6, damageRatio: 0.6, sec: 1.6, slow: 0.6, weak: 0.4, shape: 'flake', shotShape: 'snowShot' } },
  { id: 'squadron', from: ['homing', 'orbit'], badge: badges.squadron, kind: 'squadron', type: 'fusion', name: '미사일 편대', desc: '돌던 구체가 적에게 날아감', maxLevel: 1, params: { interval: 1, count: 3, distance: 46, speed: 340, turnRate: 7, damage: 31, radius: 8, shape: 'orbShot' } },
  { id: 'typhoon', from: ['boomerang', 'tornado'], badge: badges.typhoon, kind: 'typhoon', type: 'fusion', name: '태풍 부메랑', desc: '크게 돌며 닿는 적을 계속 때림', maxLevel: 1, params: { interval: 4.5, lastSec: 4, damage: 28, radius: 22, distance: 120, lift: 90, turnSpeed: 5.4, hitEverySec: 0.3, edge: 16, shape: 'typhoon' } },
];
