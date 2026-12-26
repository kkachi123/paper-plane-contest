import { badges } from './badges.js';
import type { SkillDef } from './types.js';

/**
 * 스킬 8종. 새 스킬은 항목을 추가하고, 새 동작이 필요할 때만 kind 구현을 하나 등록한다.
 * 같은 kind를 다른 수치로 재사용할 수 있다(예: statBoost).
 * 끝까지 올린 스킬은 카드로 나오지 않는다. 탄이 늘지 않는 화력 강화만 끝이 없어 레벨이 올라도 고를 것이 남는다.
 */
export const skills: SkillDef[] = [
  { id: 'power', badge: badges.flame, kind: 'statBoost', type: 'stat', name: '화력 강화', desc: '탄 피해 +20%', maxLevel: Infinity, params: { stat: 'damageMul', perLevel: 0.2 } },
  { id: 'rapid', badge: badges.rapid, kind: 'statBoost', type: 'stat', name: '속사', desc: '연사 속도 +15%', maxLevel: 5, params: { stat: 'fireRateMul', perLevel: 0.15 } },
  { id: 'multi', badge: badges.fan, kind: 'multiShot', type: 'projectile', name: '멀티샷', desc: '탄 +1발, 부채꼴로 퍼짐', maxLevel: 3, params: { spreadDeg: 11 } },
  { id: 'pierce', badge: badges.pierce, kind: 'pierce', type: 'projectile', name: '관통탄', desc: '적을 1명 더 관통', maxLevel: 3, params: { perLevel: 1, shape: 'pierceShot' } },
  {
    id: 'split',
badge: badges.split,
    kind: 'split',
    type: 'projectile',
    name: '분열탄',
    desc: '맞히면 작은 탄으로 갈라짐 (단계마다 +1발)',
    maxLevel: 3,
    params: { baseCount: 1, damageRatio: 0.5, radiusRatio: 0.6, speed: 380, spreadDeg: 70, shape: 'shard' },
  },
  {
    id: 'orbit',
badge: badges.orbit,
    kind: 'orbit',
    type: 'weapon',
    name: '회전 구체',
    desc: '비행기 주위를 도는 구체 +1개',
    maxLevel: 3,
    params: { distance: 46, angularSpeed: 3.4, damage: 10, orbRadius: 8, hitCooldown: 0.35 },
  },
  {
    id: 'homing',
badge: badges.missile,
    kind: 'homing',
    type: 'weapon',
    name: '유도 미사일',
    desc: '2초마다 적을 쫓는 미사일 +1발',
    maxLevel: 3,
    params: { interval: 2, speed: 280, turnRate: 5, damage: 25, radius: 6, spreadDeg: 40, shape: 'missile' },
  },
  { id: 'repair', badge: badges.repair, kind: 'repair', type: 'survival', name: '수리', desc: '최대 체력 +1, 체력 1 회복', maxLevel: 3, params: { maxHp: 1, heal: 1 } },
];
