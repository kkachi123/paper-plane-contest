import type { AbilityDef } from '../../config/closet.js';
import { num, type AbilityContext, type IAbility } from './IAbility.js';

/** 질주가 끝나는 순간 충격파로 둘레의 적을 때린다. */
export class DashWaveAbility implements IAbility {
  private left = 0;

  constructor(
    private readonly def: AbilityDef,
    private readonly ctx: AbilityContext,
  ) {
    ctx.events.on('dashed', ({ sec }) => (this.left = sec));
  }

  update(dt: number): void {
    if (this.left <= 0) return;
    this.left -= dt;
    if (this.left > 0) return;
    const { world, combat, stats, events } = this.ctx;
    const { x, y } = world.player;
    const reach = num(this.def, 'reach');
    events.emit('dashWaved', { x, y, reach });
    combat.blast(world.enemies, { x, y }, reach, num(this.def, 'damage') * stats.damageMul);
  }
}
