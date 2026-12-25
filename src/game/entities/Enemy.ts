import type { EnemyDef, HitDef } from '../../config/types.js';
import type { IMovePattern, Movable } from '../movement/IMovePattern.js';
import type { Bounds, IDamageable, RenderKit } from './Entity.js';
import { Entity } from './Entity.js';

let nextId = 1;

export class Enemy extends Entity implements IDamageable, Movable {
  readonly id = nextId++;
  hp: number;
  speed: number;
  age = 0;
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
  ) {
    super(x, y, def.radius);
    this.hp = def.hp * hpMul;
    this.speed = def.speed * speedMul;
  }

  takeDamage(amount: number): boolean {
    if (!this.alive) return false;
    this.hp -= amount;
    this.flash = this.hitDef.enemyFlashSec;
    if (this.hp <= 0) this.alive = false;
    return true;
  }

  update(dt: number, bounds: Bounds): void {
    this.age += dt;
    this.flash = Math.max(0, this.flash - dt);
    this.move.update(this, dt);
    if (this.y > bounds.height + this.radius * 2) {
      this.escaped = true;
      this.alive = false;
    }
  }

  render(kit: RenderKit): void {
    kit.shapes.get(this.def.shape)(kit.r, this.x, this.y, this.radius, kit.theme, { flash: this.flash > 0, seed: this.id });
  }
}
