import type { UpgradeDef } from '../../config/types.js';
import type { IStorage } from '../../core/storage/IStorage.js';
import type { PlayerStats } from '../PlayerStats.js';
import type { Wallet } from './Wallet.js';

const KEY = 'upgrades';

/** 영구 강화의 단계 저장, 가격, 구매, 능력치 적용. */
export class UpgradeService {
  constructor(
    readonly defs: readonly UpgradeDef[],
    private readonly storage: IStorage,
    private readonly wallet: Wallet,
  ) {}

  level(def: UpgradeDef): number {
    return Math.min(def.maxLevel, this.levels()[def.id] ?? 0);
  }

  isMaxed(def: UpgradeDef): boolean {
    return this.level(def) >= def.maxLevel;
  }

  /** 다음 단계 가격. */
  cost(def: UpgradeDef): number {
    return Math.round(def.cost * def.costGrowth ** this.level(def));
  }

  canBuy(def: UpgradeDef): boolean {
    return !this.isMaxed(def) && this.wallet.gold >= this.cost(def);
  }

  get anyAffordable(): boolean {
    return this.defs.some((d) => this.canBuy(d));
  }

  /** 샀으면 true. */
  buy(def: UpgradeDef): boolean {
    if (this.isMaxed(def) || !this.wallet.spend(this.cost(def))) return false;
    this.storage.set(KEY, { ...this.levels(), [def.id]: this.level(def) + 1 });
    return true;
  }

  /** 판을 시작할 때 산 만큼 능력치에 더한다. */
  applyTo(stats: PlayerStats): void {
    for (const d of this.defs) stats[d.stat] += d.perLevel * this.level(d);
  }

  clear(): void {
    this.storage.remove(KEY);
  }

  private levels(): Record<string, number> {
    return this.storage.get<Record<string, number>>(KEY, {});
  }
}
