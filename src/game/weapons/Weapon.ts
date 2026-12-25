import type { WeaponDef } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { ProjectileSpec } from '../entities/Projectile.js';
import type { IProjectileModifier } from './IProjectileModifier.js';

/** 자동 사격. 발사 간격과 탄 정보는 WeaponDef에서 매번 읽어 조절 패널 값이 바로 반영된다. */
export class Weapon {
  private cooldown = 0;
  private readonly modifiers: IProjectileModifier[] = [];

  constructor(private readonly def: WeaponDef) {}

  addModifier(m: IProjectileModifier): void {
    this.modifiers.push(m);
  }

  update(dt: number, origin: Vec2, fire: (spec: ProjectileSpec) => void): void {
    this.cooldown -= dt;
    while (this.cooldown <= 0) {
      this.cooldown += 1 / this.def.fireRate;
      let specs: ProjectileSpec[] = [
        {
          x: origin.x,
          y: origin.y - this.def.muzzleOffsetY,
          vx: 0,
          vy: -this.def.bulletSpeed,
          damage: this.def.damage,
          radius: this.def.bulletRadius,
          pierce: 0,
          shape: this.def.shape,
        },
      ];
      for (const m of this.modifiers) specs = m.apply(specs);
      specs.forEach(fire);
    }
  }
}
