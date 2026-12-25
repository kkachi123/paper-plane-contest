import type { Enemy } from './entities/Enemy.js';

/** 한 판 동안 시스템끼리 주고받는 이벤트. v0.3의 플레이 기록도 여기에 귀를 기울인다. */
export interface RunEvents {
  enemyKilled: { enemy: Enemy };
  enemyEscaped: { enemy: Enemy };
  playerHit: { hp: number; by: Enemy };
  playerDied: { by: Enemy };
}
