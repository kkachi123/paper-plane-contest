import type { Enemy } from './entities/Enemy.js';
import type { Projectile } from './entities/Projectile.js';

/** 한 판 동안 시스템끼리 주고받는 이벤트. v0.3의 플레이 기록도 여기에 귀를 기울인다. */
export interface RunEvents {
  enemyKilled: { enemy: Enemy };
  enemyEscaped: { enemy: Enemy };
  /** 기체 탄이 적에게 맞음(분열탄 같은 명중 효과가 구독) */
  projectileHit: { projectile: Projectile; enemy: Enemy };
  playerHit: { hp: number; cause: string };
  playerDied: { cause: string };
  levelUp: { level: number };
}
