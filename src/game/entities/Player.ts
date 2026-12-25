import { clamp, type Vec2 } from '../../core/math.js';
import type { HitDef, PlayerDef } from '../../config/types.js';
import { Health } from '../components/Health.js';
import type { Bounds, IDamageable, RenderKit } from './Entity.js';
import { Entity } from './Entity.js';
import type { Weapon } from '../weapons/Weapon.js';
import type { PlayerStats } from '../PlayerStats.js';

export class Player extends Entity implements IDamageable {
  readonly health: Health;

  constructor(
    x: number,
    y: number,
    private readonly def: PlayerDef,
    private readonly hitDef: HitDef,
    readonly weapon: Weapon,
    private readonly stats: PlayerStats,
  ) {
    super(x, y, def.radius);
    this.health = new Health(this.maxHp, () => this.def.invincibleSec);
  }

  get hp(): number {
    return this.health.hp;
  }

  /** 기본 최대 체력 + 스킬로 늘어난 만큼. */
  get maxHp(): number {
    return this.def.maxHp + this.stats.bonusMaxHp;
  }

  /**
   * 손가락 이동량만큼 움직인다(상대 이동이라 손가락이 기체를 가리지 않는다).
   * 세로 감도가 0이면 좌우로만 움직인다.
   */
  moveBy(delta: Vec2, bounds: Bounds): void {
    const d = this.def;
    this.x = clamp(this.x + delta.x * d.dragSensitivity, d.edgePadding, bounds.width - d.edgePadding);
    const top = bounds.height * d.moveTopRatio;
    const bottom = bounds.height - d.bottomPadding;
    this.y = clamp(this.y + delta.y * d.dragSensitivity * d.verticalSensitivity, Math.min(top, bottom), bottom);
  }

  takeDamage(amount: number): boolean {
    if (!this.alive || !this.health.takeDamage(amount)) return false;
    if (this.health.isDead) this.alive = false;
    return true;
  }

  update(dt: number): void {
    this.radius = this.def.radius;
    this.health.update(dt);
  }

  render(kit: RenderKit): void {
    const left = this.health.invincibleLeft;
    const blinking = left > 0 && Math.floor(left / this.hitDef.playerBlinkSec) % 2 === 0;
    const draw = () => kit.shapes.get(this.def.shape)(kit.r, this.x, this.y, this.def.drawSize, kit.theme, { flash: blinking, seed: 0 });
    if (blinking) kit.r.withAlpha(this.hitDef.playerBlinkAlpha, draw);
    else draw();
  }
}
