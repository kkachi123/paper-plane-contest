import type { AbilityDef } from '../../config/closet.js';
import { Rammer } from '../components/Rammer.js';
import { num, type AbilityContext, type IAbility } from './IAbility.js';

/** 일정 간격마다 저절로 질주한다. 질주가 길어지고, 질주하는 동안 다치지 않으며 부딪힌 적을 들이받는다. */
export class RamAbility implements IAbility {
  private left = 0;
  /** 다음 질주까지. 스킬을 고르고 질주해도 다시 센다 */
  private wait: number;
  private readonly rammer: Rammer;

  constructor(
    private readonly def: AbilityDef,
    private readonly ctx: AbilityContext,
  ) {
    this.rammer = new Rammer(ctx.world, ctx.combat);
    this.wait = num(def, 'interval');
    ctx.stats.bonusDashSec += num(def, 'extraSec');
    ctx.events.on('dashed', ({ sec }) => {
      this.left = sec;
      this.wait = num(def, 'interval');
      this.rammer.start();
      ctx.world.player.health.protect(sec);
      ctx.events.emit('shielded', { sec });
    });
  }

  update(dt: number): void {
    this.wait -= dt;
    if (this.wait <= 0) this.ctx.cruise.dash();
    if (this.left <= 0) return;
    this.left -= dt;
    this.rammer.strike(this.ctx.world.player, num(this.def, 'reach'), num(this.def, 'damage') * this.ctx.stats.damageMul);
  }
}
