import type { UnlockRuleDef } from '../../config/closet.js';
import { Registry } from '../../core/Registry.js';
import type { Dex } from '../dex/Dex.js';
import type { UpgradeService } from '../economy/UpgradeService.js';
import type { BestRecord } from '../records/BestRecord.js';
import type { BossMarks } from '../records/BossMarks.js';
import type { Career } from '../records/Career.js';
import type { RunRecord } from '../records/RunRecord.js';

/** 규칙이 읽을 수 있는 기록들. run은 방금 끝난 한 판이고, 판이 없을 때는 비어 있다. 나머지는 지금까지 쌓인 기록이다. */
export interface UnlockContext {
  readonly run: RunRecord;
  readonly career: Pick<Career, 'bossKills'>;
  readonly best: Pick<BestRecord, 'value'>;
  readonly marks: Pick<BossMarks, 'at'>;
  readonly dex: Pick<Dex, 'count' | 'total'>;
  readonly upgrades: Pick<UpgradeService, 'total'>;
}

/** 지금까지 가장 잘한 정도. unit이 화면에 적는 방법을 정한다(config/text의 closet.now). */
export interface UnlockProgress {
  unit: 'kills' | 'steps' | 'share' | 'meters' | 'time' | 'hits' | 'fightHits';
  value: number;
  /** 채워야 하는 값 */
  goal: number;
}

/** 얻는 조건 하나. 기록을 읽기만 하고 아무것도 바꾸지 않는다. */
export interface IUnlockRule {
  isMet(ctx: UnlockContext): boolean;
  /** 얼마나 다가갔는지. 보여 줄 기록이 아직 없으면 null */
  progress(ctx: UnlockContext): UnlockProgress | null;
}

export type UnlockRuleFactory = (def: UnlockRuleDef) => IUnlockRule;

export class UnlockRuleRegistry extends Registry<UnlockRuleFactory> {
  constructor() {
    super('unlock rule kind');
  }
}

export const num = (def: UnlockRuleDef, key: string): number => {
  const v = def.params[key];
  if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`Unlock rule '${def.kind}': param '${key}' must be a number`);
  return v;
};
