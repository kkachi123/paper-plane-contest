import type { WeaponDef } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { ProjectileSpec } from '../entities/Projectile.js';
import type { PlayerStats } from '../PlayerStats.js';
import type { IProjectileModifier } from './IProjectileModifier.js';

/** 자동 사격. 수치는 WeaponDef × 스킬 배율(PlayerStats)을 매번 읽어 바로 반영한다. */
export class Weapon {
  private cooldown = 0;
  private readonly modifiers: IProjectileModifier[] = [];

  constructor(
    private readonly def: WeaponDef,
    private readonly stats: PlayerStats,
  ) {}

  addModifier(m: IProjectileModifier): void {
    this.modifiers.push(m);
  }

  update(dt: number, origin: Vec2, fire: (volley: readonly ProjectileSpec[]) => void): void {
    this.cooldown -= dt;
    while (this.cooldown <= 0) {
      this.cooldown += 1 / (this.def.fireRate * this.stats.fireRateMul);
      let specs: ProjectileSpec[] = [
        {
          x: origin.x,
          y: origin.y - this.def.muzzleOffsetY,
          vx: 0,
          vy: -this.def.bulletSpeed,
          damage: this.def.damage * this.stats.damageMul,
          radius: this.def.bulletRadius,
          pierce: 0,
          shape: this.def.shape,
          tag: 'bullet',
        },
      ];
      for (const m of this.modifiers) specs = m.apply(specs);
      fire(specs);
    }
  }
}
