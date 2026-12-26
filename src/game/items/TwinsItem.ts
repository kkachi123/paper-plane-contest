import type { ItemDef } from '../../config/items.js';
import type { Vec2 } from '../../core/math.js';
import type { ProjectileSpec } from '../entities/Projectile.js';
import { num, type IItemEffect, type ItemContext } from './IItemEffect.js';

/** 분신 비행기: 양옆에 작은 비행기가 붙어, 내가 쏠 때마다 가운데 탄을 한 발씩 따라 쏜다. */
export class TwinsItem implements IItemEffect {
  private age = 0;
  private flying = false;

  constructor(
    private readonly def: ItemDef,
    private readonly ctx: ItemContext,
  ) {
    ctx.events.on('shotFired', ({ volley }) => {
      if (this.flying) this.follow(volley);
    });
  }

  get wingmen(): readonly Vec2[] {
    if (!this.flying) return [];
    const { x, y } = this.ctx.world.player;
    // 몸 뒤에서 양옆으로 벌어지며 나타난다
    const out = Math.min(1, this.age / num(this.def, 'joinSec'));
    return [-1, 1].map((side) => ({ x: x + side * num(this.def, 'apart') * out, y: y + num(this.def, 'back') + Math.sin(this.age * 5 + side) * 2 }));
  }

  start(): void {
    this.age = 0;
    this.flying = true;
  }

  update(dt: number): void {
    this.age += dt;
  }

  end(): void {
    this.flying = false;
  }

  private follow(volley: readonly ProjectileSpec[]): void {
    const { world } = this.ctx;
    const middle = volley.reduce((a, b) => (Math.abs(b.vx) < Math.abs(a.vx) ? b : a));
    const { player } = world;
    for (const w of this.wingmen) world.fire({ ...middle, x: w.x, y: middle.y + w.y - player.y, damage: middle.damage * num(this.def, 'damageRatio') });
  }
}
