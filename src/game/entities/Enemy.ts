import type { EnemyDef, HitDef } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { IMovePattern, Movable } from '../movement/IMovePattern.js';
import type { EnemyGun } from '../weapons/EnemyGun.js';
import type { Bounds, IDamageable, RenderKit } from './Entity.js';
import { Entity } from './Entity.js';
import { Health } from '../components/Health.js';

let nextId = 1;

export class Enemy extends Entity implements IDamageable, Movable {
  readonly id = nextId++;
  readonly health: Health;
  speed: number;
  age = 0;
  alert = false;
  private flash = 0;
  /** 아래로 빠져나갔는지(처치와 구분) */
  escaped = false;

  constructor(
    x: number,
    y: number,
    readonly def: EnemyDef,
    private readonly move: IMovePattern,
    private readonly hitDef: HitDef,
    hpMul: number,
    speedMul: number,
    /** 쏘는 적만 가진다 */
    readonly gun: EnemyGun | null,
    /** 기체(이동 패턴이 쫓을 대상) */
    private readonly target: Vec2,
  ) {
    super(x, y, def.radius);
    this.health = new Health(def.hp * hpMul);
    this.speed = def.speed * speedMul;
  }

  get hp(): number {
    return this.health.hp;
  }

  /** 방금 맞아서 번쩍이는 중인지 */
  get isFlashing(): boolean {
    return this.flash > 0;
  }

  get isElite(): boolean {
    return this.def.elite === true;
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

  render(kit: RenderKit): void {
    kit.shapes.get(this.def.shape)(kit.r, this.x, this.y, this.radius, kit.theme, { flash: this.flash > 0, seed: this.id });
    if (this.alert) {
      const h = this.hitDef;
      kit.r.text(h.alertText, this.x, this.y - this.radius - h.alertGap, { size: h.alertSize, color: kit.theme.red, align: 'center', weight: 700 });
    }
    if (this.isElite) kit.r.circle(this.x, this.y, this.radius + this.hitDef.eliteOutlineGap, null, kit.theme.red, this.hitDef.eliteOutlineWidth);
  }
}
