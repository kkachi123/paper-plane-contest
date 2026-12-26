import type { EnemyFireDef, EnemyGunDef } from '../../config/types.js';
import { clamp, type Vec2 } from '../../core/math.js';
import type { ProjectileSpec } from '../entities/Projectile.js';
import type { ShotFlight } from './ShotFlightRegistry.js';
import type { ShotPattern } from './ShotPatternRegistry.js';

export type Fire = (spec: ProjectileSpec) => void;

/** 적의 공격 하나. 일정 간격마다 정해진 모양(ShotPattern)으로 쏜다. */
export class EnemyGun {
  private cooldown: number;
  private volley = 0;
  /** 이번 발사에서 잇달아 쏠 남은 횟수 */
  private burstLeft = 0;

  constructor(
    private readonly def: EnemyGunDef,
    private readonly pattern: ShotPattern,
    private readonly fireDef: EnemyFireDef,
    private readonly speedMul: number,
    private readonly flight?: ShotFlight,
  ) {
    this.cooldown = def.warmupSec;
  }

  /** 다음 발사를 앞두고 기운을 모은 정도(0~1). 쉴 새 없이 쏘는 공격은 모으지 않는다. */
  get gathering(): number {
    const { chargeSec, intervalScale } = this.fireDef;
    if (this.burstLeft > 0 || this.def.interval * intervalScale < chargeSec * 2) return 0;
    return clamp(1 - this.cooldown / chargeSec, 0, 1);
  }

  update(dt: number, from: Vec2, target: Vec2, fire: Fire): void {
    this.cooldown -= dt;
    if (this.cooldown > 0) return;
    const { burst, interval } = this.def;
    if (this.burstLeft <= 0) this.burstLeft = burst?.count ?? 1;
    this.shoot(from, target, fire);
    this.burstLeft--;
    this.cooldown += this.burstLeft > 0 && burst ? burst.gapSec : interval * this.fireDef.intervalScale;
  }

  private shoot(from: Vec2, target: Vec2, fire: Fire): void {
    const { def } = this;
    const speed = def.bulletSpeed * this.fireDef.bulletSpeedScale * this.speedMul;
    const aim = Math.atan2(target.y - from.y, target.x - from.x);
    for (const { angle, x = from.x, pace = 1 } of this.pattern({ aim, volley: this.volley, from, target }, def.params)) {
      const spec: ProjectileSpec = { x, y: from.y, vx: Math.cos(angle) * speed * pace, vy: Math.sin(angle) * speed * pace, damage: def.damage, radius: def.radius, pierce: 0, shape: def.shape, tag: 'enemy', hostile: true };
      if (def.flight && this.flight) spec.steer = this.flight(def.flight, spec, fire, target);
      fire(spec);
    }
    this.volley++;
  }
}
