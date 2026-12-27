import type { UnlockRuleDef } from '../../config/closet.js';
import { num, type IUnlockRule, type UnlockContext, type UnlockProgress } from './IUnlockRule.js';

/** 도감을 percent%까지 채우기. 진행도도 퍼센트로 보여 준다. */
export class DexShareRule implements IUnlockRule {
  private readonly percent: number;

  constructor(def: UnlockRuleDef) {
    this.percent = num(def, 'percent');
  }

  isMet(ctx: UnlockContext): boolean {
    return this.share(ctx) >= this.percent;
  }

  progress(ctx: UnlockContext): UnlockProgress {
    return { unit: 'share', value: Math.min(this.percent, this.share(ctx)), goal: this.percent };
  }

  private share({ dex }: UnlockContext): number {
    return Math.floor((dex.count * 100) / dex.total);
  }
}
