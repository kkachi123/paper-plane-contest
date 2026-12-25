import type { AbilityDef } from '../../config/closet.js';
import { circlesOverlap } from '../../core/math.js';
import { num, type AbilityContext, type IAbility } from './IAbility.js';

/** 일정 간격마다 저절로 질주한다. 질주가 길어지고, 질주하는 동안 다치지 않으며 부딪힌 적을 들이받는다. */
export class RamAbility implements IAbility {
  private left = 0;
  /** 다음 질주까지. 스킬을 고르고 질주해도 다시 센다 */
  private wait: number;
  /** 이번 질주에서 이미 들이받은 적. 한 번씩만 때린다 */
  private readonly rammed = new Set<number>();

  constructor(
    private readonly def: AbilityDef,
    private readonly ctx: AbilityContext,
  ) {
    this.wait = num(def, 'interval');
    ctx.stats.bonusDashSec += num(def, 'extraSec');
    ctx.events.on('dashed', ({ sec }) => {
      this.left = sec;
      this.wait = num(def, 'interval');
      this.rammed.clear();
      ctx.world.player.health.protect(sec);
      ctx.events.emit('shielded', { sec });
    });
  }

  update(dt: number): void {
    this.wait -= dt;
    if (this.wait <= 0) this.ctx.cruise.dash();
    if (this.left <= 0) return;
    this.left -= dt;
    const { world, combat, stats } = this.ctx;
    const { x, y } = world.player;
    for (const e of world.enemies) {
      if (!e.alive || !e.inPlay || this.rammed.has(e.id) || !circlesOverlap(x, y, num(this.def, 'reach'), e.x, e.y, e.radius)) continue;
      this.rammed.add(e.id);
      combat.damageEnemy(e, num(this.def, 'damage') * stats.damageMul);
    }
  }
}
