import { clamp } from '../../core/math.js';
import type { HitDef, PlayerDef } from '../../config/types.js';
import type { Bounds, IDamageable, RenderKit } from './Entity.js';
import { Entity } from './Entity.js';
import type { Weapon } from '../weapons/Weapon.js';

export class Player extends Entity implements IDamageable {
  hp: number;
  private invincible = 0;

  constructor(
    x: number,
    y: number,
    private readonly def: PlayerDef,
    private readonly hitDef: HitDef,
    readonly weapon: Weapon,
  ) {
    super(x, y, def.radius);
    this.hp = def.maxHp;
  }

  /** 손가락 이동량만큼 좌우로 움직인다. */
  moveBy(dx: number, bounds: Bounds): void {
    const pad = this.def.edgePadding;
    this.x = clamp(this.x + dx * this.def.dragSensitivity, pad, bounds.width - pad);
  }

  takeDamage(amount: number): boolean {
    if (this.invincible > 0 || !this.alive) return false;
    this.hp -= amount;
    this.invincible = this.def.invincibleSec;
    if (this.hp <= 0) this.alive = false;
    return true;
  }

  update(dt: number): void {
    this.radius = this.def.radius;
    this.invincible = Math.max(0, this.invincible - dt);
  }

  render(kit: RenderKit): void {
    const blinking = this.invincible > 0 && Math.floor(this.invincible / this.hitDef.playerBlinkSec) % 2 === 0;
    const draw = () => kit.shapes.get(this.def.shape)(kit.r, this.x, this.y, this.def.drawSize, kit.theme, { flash: blinking, seed: 0 });
    if (blinking) kit.r.withAlpha(0.5, draw);
    else draw();
  }
}
