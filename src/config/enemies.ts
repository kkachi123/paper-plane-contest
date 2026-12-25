import type { EnemyDef } from './types.js';

/** 적 목록. 새 적은 여기에 항목을 추가한다(v0.2에서 낙서 벌레, 지우개 포탑 추가 예정). */
export const enemies: Record<string, EnemyDef> = {
  paperBall: {
    id: 'paperBall',
    hp: 20,
    speed: 90,
    radius: 16,
    score: 10,
    contactDamage: 1,
    move: 'straightDown',
    shape: 'crumpledBall',
  },
};
