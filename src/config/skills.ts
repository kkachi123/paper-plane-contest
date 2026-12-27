import { badges } from './badges.js';
import type { SkillDef, SkillRuleDef } from './types.js';

/** 칸을 쓰는 스킬은 slots개까지만 가진다. 칸을 모두 한 분류로 채우고 저마다 ultimateLevel까지 올린 뒤, 보스를 ultimateBosses마리 이겼으면 천하제일 기술이 열린다. 다시 뽑기는 한 판에 rerolls번이고, 같은 분류의 레벨을 stagePoints만큼 모을 때마다 빌드 스킬이 한 단계 오른다. */
export const skillRule: SkillRuleDef = { slots: 5, rerolls: 2, stagePoints: 5, ultimateLevel: 3, ultimateBosses: 6 };

/** 가까울수록 아픈 무기의 규칙. full(px)보다 가까우면 gain배, far보다 멀면 loss배이고 그 사이는 고르게 바뀐다. */
export const closeRange = { nearFull: 130, nearFar: 320, nearGain: 1.35, nearLoss: 0.85 };

/**
 * 스킬 목록. 새 스킬은 항목을 추가하고, 새 동작이 필요할 때만 kind 구현을 하나 등록한다.
 * 끝까지 올린 스킬은 카드로 나오지 않는다. 화력 강화만 끝이 없고 칸도 쓰지 않아 언제나 고를 것이 남는다.
 */
export const skills: SkillDef[] = [
  { id: 'power', badge: badges.flame, kind: 'statBoost', name: '화력 강화', desc: '탄 피해 +10%', maxLevel: Infinity, slotless: true, params: { stat: 'damageMul', perLevel: 0.1 } },
  { id: 'rapid', badge: badges.rapid, kind: 'statBoost', group: 'shot', name: '속사', desc: '연사 속도 +22%', maxLevel: 5, params: { stat: 'fireRateMul', perLevel: 0.22 } },
  { id: 'heavy', badge: badges.heavy, kind: 'heavyShot', group: 'shot', name: '뭉치탄', desc: '탄이 커지고 세짐', maxLevel: 5, params: { damage: 1, damagePerLevel: 0.07, radius: 0.6, radiusPerLevel: 0.155 } },
  { id: 'pierce', badge: badges.pierce, kind: 'pierce', group: 'shot', name: '관통탄', desc: '더 아프고, 1명 더 관통', maxLevel: 5, params: { perLevel: 1, damage: 0.3, fade: 0.8, shape: 'pierceShot' } },
  { id: 'split', badge: badges.split, kind: 'split', group: 'shot', name: '분열탄', desc: '맞히면 작은 탄 둘로 갈라짐', maxLevel: 5, params: { count: 2, damageRatio: 0.7, damageRatioPerLevel: 0.02, radiusRatio: 0.6, speed: 380, spreadDeg: 70, shape: 'shard' } },
  { id: 'ice', badge: badges.ice, kind: 'ice', group: 'weather', name: '얼음탄', desc: '맞은 적이 느려지고 더 아파함', maxLevel: 5, params: { sec: 1.4, slow: 0.25, slowPerLevel: 0.1, weak: 0.1, weakPerLevel: 0.1, shape: 'iceShot' } },
  { id: 'orbit', badge: badges.orbit, kind: 'orbit', group: 'gear', name: '회전 구체', desc: '비행기 둘레를 도는 구체 +1개', maxLevel: 5, params: { distance: 46, angularSpeed: 3.4, damage: 14, orbRadius: 8, hitCooldown: 0.35 } },
  { id: 'homing', badge: badges.missile, kind: 'homing', group: 'gear', name: '유도 미사일', desc: '쫓는 미사일 +1발, 가까울수록 강함', maxLevel: 5, params: { ...closeRange, interval: 2, speed: 280, turnRate: 5, damage: 30, radius: 6, spreadDeg: 40, shape: 'missile' } },
  { id: 'lightning', badge: badges.lightning, kind: 'lightning', group: 'weather', name: '번개', desc: '가까운 적에게 번개 +1줄기', maxLevel: 5, params: { interval: 1.6, damage: 42, strikes: 1, perTarget: 2, chillSec: 0 } },
  { id: 'boomerang', badge: badges.boomerang, kind: 'boomerang', group: 'gear', name: '부메랑', desc: '부메랑 +1개, 가까울수록 강함', maxLevel: 5, params: { ...closeRange, interval: 2.2, damage: 26, radius: 13, speed: 430, range: 330, spreadDeg: 24, shape: 'boomerang' } },
  { id: 'tornado', badge: badges.tornado, kind: 'tornado', group: 'weather', name: '회오리', desc: '천천히 나아가며 계속 때림', maxLevel: 5, params: { interval: 3.4, damage: 9, damagePerLevel: 1, radius: 22, radiusPerLevel: 6, speed: 105, sway: 70, swaySpeed: 2.6, hitEverySec: 0.25, shape: 'tornado' } },
  { id: 'ricochet', badge: badges.ricochet, kind: 'ricochet', group: 'shot', name: '도탄', desc: '맞힌 탄이 옆 적에게 튕김', maxLevel: 5, params: { reach: 220, speed: 620, damageRatio: 0.8, damageRatioPerLevel: 0.05, aloneRatio: 0.45, aloneRatioPerLevel: 0.0125 } },
  { id: 'hail', badge: badges.hail, kind: 'hail', group: 'weather', name: '우박', desc: '적 머리 위로 우박 +2개', maxLevel: 5, params: { interval: 2, count: 2, damage: 20, radius: 10, reach: 66, speed: 640, stagger: 46, shape: 'hailstone' } },
  { id: 'rainCloud', badge: badges.rainCloud, kind: 'rainCloud', group: 'weather', name: '먹구름', desc: '앞쪽 위에 머물며 비로 계속 때림', maxLevel: 5, params: { interval: 5, damage: 9, halfWidth: 46, halfWidthPerLevel: 13, hitEverySec: 0.25, lastSec: 3, lastSecPerLevel: 0.7, top: 96, ahead: 400, rain: 330, splash: 1.8, shape: 'rainCloud' } },
  { id: 'paperBlade', badge: badges.paperBlade, kind: 'paperBlade', group: 'gear', name: '종이 칼', desc: '앞을 크게 벰, 가까울수록 강함', maxLevel: 5, params: { interval: 1.7, intervalPerLevel: -0.25, damage: 44, farRatio: 0.5, radius: 34, radiusPerLevel: 8, ahead: 26, speed: 560, range: 420, shape: 'slash' } },
  { id: 'waterBalloon', badge: badges.waterBalloon, kind: 'waterBalloon', group: 'gear', name: '물풍선', desc: '몰린 곳에서 터짐, 가까울수록 강함', maxLevel: 5, params: { ...closeRange, interval: 2.6, damage: 50, reach: 58, reachPerLevel: 8, radius: 10, flySec: 0.55, arc: 70, shape: 'waterBalloon' } },
];
