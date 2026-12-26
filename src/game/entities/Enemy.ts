import type { EnemyDef, EnemyTier, HitDef } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { ChargeWarning, IMovePattern, Movable } from '../movement/IMovePattern.js';
import type { EnemyArsenal } from '../weapons/EnemyArsenal.js';
import type { Bounds, IDamageable } from './Entity.js';
import { Entity } from './Entity.js';
import { Health } from '../components/Health.js';

let nextId = 1;

export class Enemy extends Entity implements IDamageable, Movable {
  readonly id = nextId++;
  readonly health: Health;
  private readonly maxHp: number;
  speed: number;
  age = 0;
  warning: ChargeWarning | null = null;
  private flash = 0;
  /** 아래로 빠져나갔는지(처치와 구분) */
  escaped = false;

  constructor(
    x: number,
    y: number,
    readonly def: EnemyDef,
    private readonly move: IMovePattern,
    private readonly hitDef: HitDef,
    private readonly mul: { hpMul: number; speedMul: number; fireRateMul: number },
    /** 쏘는 적만 가진다 */
    readonly arsenal: EnemyArsenal | null,
    /** 기체(이동 패턴이 쫓을 대상) */
    private readonly target: Vec2,
  ) {
    super(x, y, def.radius);
    this.maxHp = def.hp * mul.hpMul;
    this.health = new Health(this.maxHp);
    this.speed = def.speed * mul.speedMul;
  }

  get hp(): number {
    return this.health.hp;
  }

  /** 남은 체력 비율(0~1) */
  get hpRatio(): number {
    return Math.max(0, this.health.hp / this.maxHp);
  }

  /** 발사 빠르기. 바퀴가 쌓일수록, 체력이 얼마 남지 않은 보스일수록 빨라진다 */
  get tempo(): number {
    const { rage } = this.def;
    return this.mul.fireRateMul * (rage && this.hpRatio < rage.below ? rage.rate : 1);
  }

  /** 방금 맞아서 번쩍이는 중인지 */
  get isFlashing(): boolean {
    return this.flash > 0;
  }

  /** 판 안에 들어왔는지. 화면 밖에 있는 동안은 맞지도 때리지도 않는다 */
  get inPlay(): boolean {
    return this.y >= -this.radius;
  }

  /** 쏘려고 기운을 모은 정도(0~1) */
  get gathering(): number {
    return this.inPlay ? (this.arsenal?.gathering ?? 0) : 0;
  }

  get tier(): EnemyTier {
    return this.def.tier ?? 'normal';
  }

  takeDamage(amount: number): boolean {
    if (!this.alive || !this.health.takeDamage(amount)) return false;
    this.flash = this.hitDef.enemyFlashSec;
    if (this.health.isDead) this.alive = false;
    return true;
  }

  update(dt: number, bounds: Bounds): void {
    this.age += dt;
    this.flash = Math.max(0, this.flash - dt);
    this.move.update(this, dt, { target: this.target, width: bounds.width, height: bounds.height });
    if (this.y > bounds.height + this.radius * 2) {
      this.escaped = true;
      this.alive = false;
    }
  }
}
