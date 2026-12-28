import type { AbilityDef, AbilityStep, PlaneItem } from '../../config/closet.js';
import type { FlairDef } from '../../config/flairs.js';
import { modelAt } from '../../config/planes.js';
import type { IStorage } from '../../core/storage/IStorage.js';
import type { Wallet } from '../economy/Wallet.js';

const LEVELS = 'planeLevels';

/** 비행기의 능력을 골드로 키우고, 지금 단계의 능력과 겉모습을 알려 준다. 실패는 없다. */
export class Hangar {
  constructor(
    private readonly storage: IStorage,
    private readonly wallet: Wallet,
    private readonly owns: (plane: PlaneItem) => boolean,
  ) {}

  /** 0이면 처음 능력 그대로. */
  level(plane: PlaneItem): number {
    return Math.min(plane.steps.length - 1, this.levels[plane.id] ?? 0);
  }

  now(plane: PlaneItem): AbilityStep {
    return plane.steps[this.level(plane)];
  }

  /** 다음 단계. 끝까지 키웠으면 null. */
  next(plane: PlaneItem): AbilityStep | null {
    return plane.steps[this.level(plane) + 1] ?? null;
  }

  canRaise(plane: PlaneItem): boolean {
    const next = this.next(plane);
    return next !== null && this.owns(plane) && this.wallet.gold >= next.cost;
  }

  /** 골드를 내고 한 단계 키운다. 키울 수 없으면 false. */
  raise(plane: PlaneItem): boolean {
    const next = this.next(plane);
    if (!next || !this.canRaise(plane) || !this.wallet.spend(next.cost)) return false;
    this.storage.set(LEVELS, { ...this.levels, [plane.id]: this.level(plane) + 1 });
    return true;
  }

  /** 모두 끝까지 키운다(테스트용). */
  fill(planes: readonly PlaneItem[]): void {
    this.storage.set(LEVELS, Object.fromEntries(planes.map((p) => [p.id, p.steps.length - 1])));
  }

  /** 처음부터 지금 단계까지 덧씌운 능력들. */
  abilities(plane: PlaneItem): AbilityDef[] {
    const all = new Map<string, AbilityDef>();
    for (const { kind, params } of this.reached(plane).flatMap((s) => s.abilities)) all.set(kind, { kind, params: { ...all.get(kind)?.params, ...params } });
    return [...all.values()];
  }

  /** 지금 단계의 비행기 모형. */
  model(plane: PlaneItem): string {
    return modelAt(plane.model, this.level(plane));
  }

  flair(plane: PlaneItem): FlairDef {
    return Object.assign({}, ...this.reached(plane).map((s) => s.flair));
  }

  private reached(plane: PlaneItem): AbilityStep[] {
    return plane.steps.slice(0, this.level(plane) + 1);
  }

  private get levels(): Record<string, number> {
    return this.storage.get<Record<string, number>>(LEVELS, {});
  }
}
