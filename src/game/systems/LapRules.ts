import type { HeatDef, LapDef, LapRuleDef } from '../../config/types.js';

/** 몇 바퀴째인지에 따라 무엇이 더해지는지 알려 준다. 규칙은 표(config/laps)가 정하고 여기서는 읽기만 한다. */
export class LapRules {
  constructor(private readonly def: LapRuleDef) {}

  /** lap은 이미 돈 바퀴 수(첫 바퀴가 0). */
  at(lap: number): LapDef {
    const { table, beyond, cap } = this.def;
    const last = table.length - 1;
    const base = table[Math.min(lap, last)];
    const over = Math.max(0, lap - last);
    const grow = (key: keyof HeatDef): number => Math.max(base[key], Math.min(cap[key], base[key] + beyond[key] * over));
    return { ...base, bulletSpeedMul: grow('bulletSpeedMul'), fireRateMul: grow('fireRateMul'), chargeRateMul: grow('chargeRateMul') };
  }
}
