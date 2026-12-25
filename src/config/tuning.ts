import type { TuningParam } from '../core/tuning/TuningParam.js';
import type { GameConfig } from './types.js';

/** 조절 패널에 노출할 수치 목록. 항목을 추가하면 패널에 자동으로 나타난다. */
export const createTuningParams = (c: GameConfig): TuningParam[] => {
  const ball = c.enemies.paperBall as unknown as Record<string, unknown>;
  const P = c.player as unknown as Record<string, unknown>;
  const W = c.weapon as unknown as Record<string, unknown>;
  const S = c.spawn as unknown as Record<string, unknown>;
  return [
    { id: 'player.dragSensitivity', group: '조작', label: '드래그 감도(배)', min: 0.5, max: 2.5, step: 0.1, target: P, key: 'dragSensitivity' },
    { id: 'player.verticalSensitivity', group: '조작', label: '세로 이동 배율(0이면 좌우만)', min: 0, max: 1.5, step: 0.1, target: P, key: 'verticalSensitivity' },
    { id: 'player.moveTopRatio', group: '조작', label: '올라갈 수 있는 높이(위에서부터 비율)', min: 0.1, max: 0.85, step: 0.05, target: P, key: 'moveTopRatio' },
    { id: 'player.maxHp', group: '기체', label: '최대 체력', min: 1, max: 10, step: 1, target: P, key: 'maxHp' },
    { id: 'player.invincibleSec', group: '기체', label: '피격 후 무적(초)', min: 0, max: 3, step: 0.1, target: P, key: 'invincibleSec' },
    { id: 'player.radius', group: '기체', label: '피격 판정 크기', min: 4, max: 20, step: 1, target: P, key: 'radius' },
    { id: 'weapon.fireRate', group: '공격', label: '초당 발사 수', min: 1, max: 20, step: 0.5, target: W, key: 'fireRate' },
    { id: 'weapon.bulletSpeed', group: '공격', label: '탄 속도', min: 200, max: 1000, step: 20, target: W, key: 'bulletSpeed' },
    { id: 'weapon.damage', group: '공격', label: '탄 피해', min: 1, max: 50, step: 1, target: W, key: 'damage' },
    { id: 'enemy.paperBall.hp', group: '적: 종이공', label: '체력', min: 5, max: 100, step: 5, target: ball, key: 'hp' },
    { id: 'enemy.paperBall.speed', group: '적: 종이공', label: '하강 속도', min: 30, max: 300, step: 10, target: ball, key: 'speed' },
    { id: 'spawn.startInterval', group: '난이도', label: '처음 생성 간격(초)', min: 0.2, max: 3, step: 0.05, target: S, key: 'startInterval' },
    { id: 'spawn.minInterval', group: '난이도', label: '최소 생성 간격(초)', min: 0.1, max: 2, step: 0.05, target: S, key: 'minInterval' },
    { id: 'spawn.rampSec', group: '난이도', label: '최소 간격까지 걸리는 시간(초)', min: 20, max: 300, step: 10, target: S, key: 'rampSec' },
    { id: 'spawn.hpGrowthPerMin', group: '난이도', label: '분당 적 체력 증가(배)', min: 0, max: 2, step: 0.05, target: S, key: 'hpGrowthPerMin' },
    { id: 'spawn.speedGrowthPerMin', group: '난이도', label: '분당 적 속도 증가(배)', min: 0, max: 1, step: 0.05, target: S, key: 'speedGrowthPerMin' },
  ];
};
