import type { ItemContext, IItemEffect } from './IItemEffect.js';

/** 종이 방패: 맞는 순간 한 번 대신 막아 주고 사라진다. */
export class ShieldItem implements IItemEffect {
  spent = false;

  constructor(private readonly ctx: ItemContext) {}

  start(): void {
    this.spent = false;
    const { player } = this.ctx.world;
    player.health.guard = () => {
      this.spent = true;
      this.ctx.events.emit('guarded', { x: player.x, y: player.y });
    };
  }

  end(): void {
    this.ctx.world.player.health.guard = null;
  }
}
