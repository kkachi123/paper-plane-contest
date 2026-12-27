import type { UnlockRuleDef } from '../../config/closet.js';
import type { BossRecord } from '../records/RunRecord.js';
import { num, type IUnlockRule, type UnlockContext, type UnlockProgress } from './IUnlockRule.js';

/** 한 판에서 order번째 보스를 이긴 순간의 기록을 보는 규칙들의 공통 부분. 그 보스를 이기지 못한 판은 언제나 거짓이다. */
export abstract class BossRule implements IUnlockRule {
  protected readonly order: number;

  constructor(protected readonly def: UnlockRuleDef) {
    this.order = num(def, 'order');
  }

  isMet({ run }: UnlockContext): boolean {
    const boss = run.bosses[this.order - 1];
    return boss !== undefined && this.accepts(boss);
  }

  abstract progress(ctx: UnlockContext): UnlockProgress | null;

  protected abstract accepts(boss: BossRecord): boolean;
}

/** order번째 보스까지 모두 이기기. 다가간 정도는 최고 거리로 보여 준다(meters는 그 보스가 있는 거리) */
export class ClearBossRule extends BossRule {
  progress({ best }: UnlockContext): UnlockProgress {
    const goal = num(this.def, 'meters');
    return { unit: 'meters', value: Math.min(goal, best.value), goal };
  }

  protected accepts(): boolean {
    return true;
  }
}

/** order번째 보스를 이길 때까지의 값 하나가 most를 넘지 않기. 시간, 맞은 횟수, 보스전에서 맞은 횟수가 이 규칙을 쓴다. */
export class AtMostRule extends BossRule {
  private readonly most: number;

  constructor(
    def: UnlockRuleDef,
    private readonly field: keyof BossRecord,
    private readonly unit: UnlockProgress['unit'],
  ) {
    super(def);
    this.most = num(def, 'most');
  }

  progress({ marks }: UnlockContext): UnlockProgress | null {
    const mark = marks.at(this.order);
    return mark ? { unit: this.unit, value: mark[this.field], goal: this.most } : null;
  }

  protected accepts(boss: BossRecord): boolean {
    return boss[this.field] <= this.most;
  }
}
