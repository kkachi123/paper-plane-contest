import type { EnemyGunDef } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { ProjectileSpec } from '../entities/Projectile.js';

/** 적의 조준 사격. 목표 방향으로 일정 간격마다 한 발. */
export class EnemyGun {
  private cooldown: number;

  constructor(private readonly def: EnemyGunDef) {
    this.cooldown = def.warmupSec;
  }

  update(dt: number, from: Vec2, target: Vec2, fire: (spec: ProjectileSpec) => void): void {
    this.cooldown -= dt;
    if (this.cooldown > 0) return;
    this.cooldown += this.def.interval;
    const dx = target.x - from.x;
    const dy = target.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    fire({
      x: from.x,
      y: from.y,
      vx: (dx / len) * this.def.bulletSpeed,
      vy: (dy / len) * this.def.bulletSpeed,
      damage: this.def.damage,
      radius: this.def.radius,
      pierce: 0,
      shape: this.def.shape,
      tag: 'enemy',
      hostile: true,
    });
  }
}
