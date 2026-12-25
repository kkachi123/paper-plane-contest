import type { ProjectileSpec } from '../entities/Projectile.js';

/**
 * 탄 변형(멀티샷, 관통, 분열 등). 발사할 탄 목록을 받아 바꾼 목록을 돌려준다.
 * v0.1에는 구현이 없고, v0.2 스킬에서 추가한다.
 */
export interface IProjectileModifier {
  apply(specs: ProjectileSpec[]): ProjectileSpec[];
}
