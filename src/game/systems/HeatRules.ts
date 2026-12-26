import type { HeatDef, HeatRuleDef, HeatStepDef } from '../../config/types.js';

/** 지나온 맵의 수에 따라 적이 얼마나 거세지는지 알려 준다. 규칙은 표(config/heat)가 정하고 여기서는 읽기만 한다. */
export class HeatRules {
  constructor(private readonly def: HeatRuleDef) {}

  /** section번째 맵(처음이 0)까지 오른 단계 */
  step(section: number): number {
    return Math.floor(section / this.def.everyMaps);
  }

  /** section번째 맵의 세기. again은 그 맵에만 둘째 단계부터 더 곱하는 값 */
  at(section: number, again: Partial<HeatDef> = {}): HeatStepDef {
    const { table, beyond, cap } = this.def;
    const step = this.step(section);
    const last = table.length - 1;
    const base = table[Math.min(step, last)];
    const over = Math.max(0, step - last);
    const grow = (key: keyof HeatDef): number => Math.max(base[key], Math.min(cap[key], base[key] + beyond[key] * over)) * (step > 0 ? again[key] ?? 1 : 1);
    return { ...base, bulletSpeedMul: grow('bulletSpeedMul'), fireRateMul: grow('fireRateMul'), chargeRateMul: grow('chargeRateMul'), moveMul: grow('moveMul') };
  }
}
