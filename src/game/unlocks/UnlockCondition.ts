import type { IUnlockRule, UnlockContext, UnlockProgress } from './IUnlockRule.js';

/** 코디 하나를 얻는 조건. 규칙이 모두 참이어야 달성이다. 규칙이 없으면 달성할 수 없다. */
export class UnlockCondition {
  constructor(private readonly rules: readonly IUnlockRule[]) {
    if (rules.length === 0) throw new Error('Unlock condition needs at least one rule');
  }

  isMet(ctx: UnlockContext): boolean {
    return this.rules.every((r) => r.isMet(ctx));
  }

  /** 화면에 보여 줄 가까워진 정도. 뒤에 적은 규칙일수록 어려우므로 뒤에서부터 기록이 있는 것을 고른다. */
  progress(ctx: UnlockContext): UnlockProgress | null {
    for (let i = this.rules.length - 1; i >= 0; i--) {
      const found = this.rules[i].progress(ctx);
      if (found) return found;
    }
    return null;
  }
}
