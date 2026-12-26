import type { BehaviorDef } from '../../config/types.js';
import { num, type ISkill, type SkillContext } from './ISkill.js';

/** interval초마다 한 번씩 저절로 나가는 스킬의 공통 부분. 무엇을 내보내는지만 하위 클래스가 정한다. */
export abstract class PeriodicSkill implements ISkill {
  protected level = 0;
  private timer = 0;

  constructor(
    readonly def: BehaviorDef,
    protected readonly ctx: SkillContext,
  ) {}

  onLevel(level: number): void {
    this.level = level;
  }

  update(dt: number): void {
    this.timer -= dt;
    if (this.timer > 0) return;
    this.timer += this.interval;
    this.release();
  }

  /** 단계가 올라 더 자주 나가는 스킬은 바꿔 쓴다. */
  protected get interval(): number {
    return num(this.def, 'interval');
  }

  protected abstract release(): void;

  /** params의 damage에 탄 피해 배율을 곱한 값 */
  protected get damage(): number {
    return num(this.def, 'damage') * this.ctx.stats.damageMul;
  }
}
