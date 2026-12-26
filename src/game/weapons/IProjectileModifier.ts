import type { ProjectileSpec } from '../entities/Projectile.js';

/**
 * 탄 변형(뭉치탄, 관통탄 등). 발사할 탄 목록을 받아 바꾼 목록을 돌려준다.
 * 구현: HeavyShotSkill, PierceSkill.
 */
export interface IProjectileModifier {
  apply(specs: ProjectileSpec[]): ProjectileSpec[];
}
