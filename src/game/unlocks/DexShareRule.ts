import type { UnlockRuleDef } from '../../config/closet.js';
import { num, type IUnlockRule, type UnlockContext, type UnlockProgress } from './IUnlockRule.js';

/** 도감을 percent%까지 채우기. 도감에 들어갈 것이 늘면 채울 수도 함께 는다. */
export class DexShareRule implements IUnlockRule {
  private readonly percent: number;

  constructor(def: UnlockRuleDef) {
    this.percent = num(def, 'percent');
  }

  isMet(ctx: UnlockContext): boolean {
    return ctx.dex.count >= this.goal(ctx);
  }

  progress(ctx: UnlockContext): UnlockProgress {
    const goal = this.goal(ctx);
    return { unit: 'entries', value: Math.min(goal, ctx.dex.count), goal };
  }

  private goal({ dex }: UnlockContext): number {
    return Math.ceil((dex.total * this.percent) / 100);
  }
}
