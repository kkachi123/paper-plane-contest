import type { Vec2 } from '../core/math.js';
import type { Enemy } from './entities/Enemy.js';
import type { Projectile } from './entities/Projectile.js';

/** 한 판 동안 시스템끼리 주고받는 이벤트. 소리와 연출도 여기에 귀를 기울인다. */
export interface RunEvents {
  enemyKilled: { enemy: Enemy };
  enemyEscaped: { enemy: Enemy };
  /** 기체가 쏨. from은 기체의 위치(살아 있는 참조) */
  shotFired: { from: Vec2; shape: string };
  /** 기체 탄이 적에게 맞음(분열탄 같은 명중 효과가 구독) */
  projectileHit: { projectile: Projectile; enemy: Enemy };
  playerHit: { hp: number; cause: string };
  playerDied: { cause: string };
  levelUp: { level: number };
  goldGained: { amount: number; x: number; y: number };
  /** 스킬을 고르고 질주를 시작함 */
  dashed: Record<string, never>;
  /** 비행기가 다음 단계로 진화함 */
  planeEvolved: { stage: number };
  /** 보스가 곧 나타남. 거리 진행이 멈춘다 */
  bossWarned: { name: string };
  /** 예고가 끝나고 보스가 날아 들어옴 */
  bossArrived: { name: string };
  bossDefeated: { name: string };
  /** 새 풍경에 들어섬. home이면 지구를 한 바퀴 돌아 출발 풍경으로 온 것 */
  biomeEntered: { name: string; home: boolean };
}
