import type { ItemDef } from '../../config/items.js';
import { Rammer } from '../components/Rammer.js';
import { num, type IItemEffect, type ItemContext } from './IItemEffect.js';

/** 로켓 돌진: 아주 빠르게 나아가며 부딪히는 적을 모두 들이받는다. 지나친 만큼의 적이 몰려와 경험치가 뒤처지지 않는다. */
export class BoostItem implements IItemEffect {
  private readonly rammer: Rammer;
  private nextFoe = 0;

  constructor(
    private readonly def: ItemDef,
    private readonly ctx: ItemContext,
  ) {
    this.rammer = new Rammer(ctx.world, ctx.combat);
  }

  start(): void {
    this.rammer.start();
    this.nextFoe = 0;
    this.ctx.cruise.surge(this.def.sec, num(this.def, 'speed'));
  }

  update(dt: number): void {
    const { def, ctx: { world, stats, spawner } } = this;
    // 끝난 뒤에도 잠깐은 다치지 않아서, 적들 한가운데서 멈춰도 억울하게 맞지 않는다
    world.player.health.protect(num(def, 'graceSec'));
    this.nextFoe -= dt;
    if (this.nextFoe <= 0) {
      this.nextFoe += num(def, 'foeEverySec');
      spawner.rush(num(def, 'foeSpeed'));
    }
    this.rammer.strike(world.player, num(def, 'reach'), num(def, 'damage') * stats.damageMul);
  }

  end(): void {
    this.ctx.cruise.settle();
  }
}
