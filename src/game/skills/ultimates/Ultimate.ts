import type { BehaviorDef } from '../../../config/types.js';
import { Later } from '../../../core/Later.js';
import type { Enemy } from '../../entities/Enemy.js';
import { num, type ISkill, type SkillContext } from '../ISkill.js';
import { nearest } from '../targeting.js';

/** 천하제일 기술의 공통 부분. 힘이 차면 저절로 나가고, 적이 없거나 보스가 들어서는 중이면 기다린다. 무엇이 벌어지는지만 하위 클래스가 정한다. */
export abstract class Ultimate implements ISkill {
  /** 다음에 나갈 힘이 찬 정도(0~1). 얻자마자 한 번 나간다 */
  charge = 1;
  private readonly steps = new Later();
  /** 이번 기술이 보스마다 더 깎을 수 있는 체력 */
  private bossLeft = new WeakMap<Enemy, number>();

  constructor(
    readonly def: BehaviorDef,
    protected readonly ctx: SkillContext,
  ) {}

  onLevel(): void {}

  update(dt: number): void {
    this.steps.update(dt);
    this.charge = Math.min(1, this.charge + dt / num(this.def, 'interval'));
    const { enemies, player } = this.ctx.world;
    if (this.charge < 1 || enemies.some((e) => e.entering) || !nearest(this.ctx.world, player)) return;
    this.charge = 0;
    this.bossLeft = new WeakMap();
    this.ctx.events.emit('ultimateUnleashed', {});
    this.release();
  }

  protected abstract release(): void;

  /** gapSec 간격으로 count번 되풀이한다. */
  protected repeat(count: number, gapSec: number, step: (i: number) => void, from = 0): void {
    for (let i = 0; i < count; i++) this.steps.add(from + i * gapSec, () => step(i));
  }

  /** 적을 때린다. 보스는 기술 한 번에 정해진 몫까지만 깎인다. */
  protected hurt(e: Enemy): void {
    let amount = this.damage;
    if (e.tier === 'boss') {
      const left = this.bossLeft.get(e) ?? e.maxHp * num(this.def, 'bossShare');
      amount = Math.min(amount, left);
      this.bossLeft.set(e, left - amount);
    }
    if (amount > 0) this.ctx.combat.damageEnemy(e, amount);
  }

  protected get damage(): number {
    return num(this.def, 'damage') * this.ctx.stats.damageMul;
  }
}
