import type { AbilityDef } from '../../config/closet.js';
import { num, type AbilityContext, type IAbility } from './IAbility.js';

/** 부활: 쓰러지는 순간 한 판에 한 번 다시 일어난다. 단계가 오르면 둘레를 휩쓸고 한동안 더 세진다. */
export class ReviveAbility implements IAbility {
  /** 더 세진 상태의 남은 시간과 그동안 더한 피해 배율 */
  private left = 0;
  private extra = 0;

  constructor(
    private readonly def: AbilityDef,
    private readonly ctx: AbilityContext,
  ) {
    ctx.world.player.health.addRescue(() => this.rise());
  }

  update(dt: number): void {
    if (this.left <= 0) return;
    this.left -= dt;
    if (this.left > 0) return;
    this.ctx.stats.damageMul -= this.extra;
  }

  /** 다시 일어날 때의 체력을 돌려준다. */
  private rise(): number {
    const { def, ctx: { world, stats, combat, events } } = this;
    const { player } = world;
    const blast = num(def, 'blast');
    if (blast > 0) {
      world.clearHostile();
      combat.blast(world.enemies, player, Infinity, blast * stats.damageMul);
    }
    this.left = num(def, 'powerSec');
    this.extra = this.left > 0 ? stats.damageMul * (num(def, 'power') - 1) : 0;
    stats.damageMul += this.extra;
    player.health.protect(num(def, 'safeSec'));
    events.emit('revived', { x: player.x, y: player.y });
    return num(def, 'hp');
  }
}
