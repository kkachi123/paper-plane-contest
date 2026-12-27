import { AtMostRule, ClearBossRule } from './BossRule.js';
import { DexShareRule } from './DexShareRule.js';
import type { UnlockRuleRegistry } from './IUnlockRule.js';
import { TotalRule } from './TotalRule.js';

/** 얻는 규칙의 종류(kind) 등록. 새 규칙은 여기 한 줄을 더하고 config/closet.ts의 rules에 적는다. */
export const registerUnlockRules = (rules: UnlockRuleRegistry): void => {
  rules
    .register('bossTotal', (d) => new TotalRule(d, 'kills', ({ career }) => career.bossKills))
    .register('upgradeTotal', (d) => new TotalRule(d, 'steps', ({ upgrades }) => upgrades.total))
    .register('bestMeters', (d) => new TotalRule(d, 'meters', ({ best }) => best.value))
    .register('dexShare', (d) => new DexShareRule(d))
    .register('clearBoss', (d) => new ClearBossRule(d))
    .register('timeLimit', (d) => new AtMostRule(d, 'sec', 'time'))
    .register('hitLimit', (d) => new AtMostRule(d, 'hits', 'hits'))
    .register('bossHitLimit', (d) => new AtMostRule(d, 'fightHits', 'fightHits'));
};
