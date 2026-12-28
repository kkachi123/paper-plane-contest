import type { EnhanceRule, UpgradeDef, UpgradeStep } from '../../config/types.js';
import type { IStorage } from '../../core/storage/IStorage.js';
import type { PlayerStats } from '../PlayerStats.js';
import type { Wallet } from './Wallet.js';

const LEVELS = 'upgrades';
const FAILS = 'upgradeFails';

/** 다음 강화의 성공 확률. */
export interface Odds {
  /** 처음 확률과, 실패가 쌓여 오른 만큼(0~1) */
  base: number;
  bonus: number;
  /** 이번을 포함해 이만큼 하면 반드시 성공한다 */
  sureIn: number;
}

/** 강화 한 번의 결과. */
export interface Attempt {
  def: UpgradeDef;
  success: boolean;
  /** 이번에 도전한 단계 */
  step: UpgradeStep;
  /** 하기 전의 단계와 확률 */
  level: number;
  odds: Odds;
}

/** level단계까지 오른 양을 모두 더한 값. */
export const gainAt = ({ steps }: UpgradeDef, level: number): number => steps.slice(0, level).reduce((sum, s) => sum + s.gain, 0);

/** 영구 강화: 단계 저장, 가격과 확률, 강화 시도, 능력치 적용. 실패해도 단계는 내려가지 않는다. */
export class UpgradeService {
  constructor(
    readonly defs: readonly UpgradeDef[],
    private readonly rule: EnhanceRule,
    private readonly storage: IStorage,
    private readonly wallet: Wallet,
    /** 0~1 난수 */
    private readonly roll: () => number = Math.random,
  ) {}

  level(def: UpgradeDef): number {
    return Math.min(def.steps.length, this.read(LEVELS, def));
  }

  /** 모든 강화의 단계를 더한 수. */
  get total(): number {
    return this.defs.reduce((sum, d) => sum + this.level(d), 0);
  }

  /** 다음 단계. 끝까지 올렸으면 null. */
  next(def: UpgradeDef): UpgradeStep | null {
    return def.steps[this.level(def)] ?? null;
  }

  odds(def: UpgradeDef): Odds | null {
    const step = this.next(def);
    if (!step) return null;
    const { chance: base } = step;
    const fails = this.read(FAILS, def);
    const sureIn = base >= 1 ? 1 : Math.max(1, Math.ceil(this.rule.sureAfter / base) - fails);
    const bonus = sureIn === 1 ? 1 - base : Math.min(1 - base, fails * base * this.rule.failBonus);
    return { base, bonus, sureIn };
  }

  canBuy(def: UpgradeDef): boolean {
    const step = this.next(def);
    return step !== null && this.wallet.gold >= step.cost;
  }

  get anyAffordable(): boolean {
    return this.defs.some((d) => this.canBuy(d));
  }

  /** 골드를 내고 강화를 시도한다. 결과는 바로 저장한다. 골드가 모자라거나 끝까지 올렸으면 null. */
  attempt(def: UpgradeDef): Attempt | null {
    const step = this.next(def);
    const odds = this.odds(def);
    if (!step || !odds || !this.wallet.spend(step.cost)) return null;
    const level = this.level(def);
    const success = this.roll() < odds.base + odds.bonus;
    this.write(FAILS, def, success ? 0 : this.read(FAILS, def) + 1);
    if (success) this.write(LEVELS, def, level + 1);
    return { def, success, step, level, odds };
  }

  /** 판을 시작할 때 강화한 만큼 능력치에 더한다. */
  applyTo(stats: PlayerStats): void {
    for (const d of this.defs) stats[d.stat] += gainAt(d, this.level(d));
  }

  /** 모두 끝까지 올린다(테스트용). */
  fill(): void {
    this.storage.set(LEVELS, Object.fromEntries(this.defs.map((d) => [d.id, d.steps.length])));
  }

  clear(): void {
    this.storage.remove(LEVELS);
    this.storage.remove(FAILS);
  }

  private read(key: string, def: UpgradeDef): number {
    return this.storage.get<Record<string, number>>(key, {})[def.id] ?? 0;
  }

  private write(key: string, def: UpgradeDef, value: number): void {
    this.storage.set(key, { ...this.storage.get<Record<string, number>>(key, {}), [def.id]: value });
  }
}
