import type { UnlockRuleDef } from '../../config/closet.js';
import { num, type IUnlockRule, type UnlockContext, type UnlockProgress } from './IUnlockRule.js';

/** 지금까지 쌓인 기록 하나가 amount에 닿기. 여러 판에 걸쳐 채운다. */
export class TotalRule implements IUnlockRule {
  private readonly amount: number;

  constructor(
    def: UnlockRuleDef,
    private readonly unit: UnlockProgress['unit'],
    private readonly read: (ctx: UnlockContext) => number,
  ) {
    this.amount = num(def, 'amount');
  }

  isMet(ctx: UnlockContext): boolean {
    return this.read(ctx) >= this.amount;
  }

  progress(ctx: UnlockContext): UnlockProgress {
    return { unit: this.unit, value: Math.min(this.amount, this.read(ctx)), goal: this.amount };
  }
}
