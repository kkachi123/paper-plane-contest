import type { BadgeDef } from '../../config/badges.js';
import type { SkillDef, SkillRuleDef } from '../../config/types.js';
import type { PlayerStats } from '../PlayerStats.js';
import type { SkillInventory, SkillSummary } from './SkillInventory.js';

/** 레벨업 카드 한 장. */
export interface SkillOffer {
  def: SkillDef;
  /** 고르면 될 단계 */
  nextLevel: number;
  /** 카드에 함께 보이는 짝. 합체 카드에는 합쳐질 재료가 들어간다. mine은 가지고 있는지 */
  pair: readonly { badge: BadgeDef; mine: boolean }[];
  fusion: boolean;
}

/** 레벨업 때 어떤 카드를 보여 줄지 정한다. 합체할 수 있으면 합체 카드가 반드시 맨 앞에 나온다. */
export class SkillDraft {
  private left: number;

  constructor(
    private readonly inventory: SkillInventory,
    private readonly rule: SkillRuleDef,
    private readonly stats: PlayerStats,
    /** 한 번에 보여 주는 카드 수 */
    private readonly count: number,
    private readonly random: () => number = Math.random,
  ) {
    this.left = rule.rerolls;
  }

  get rerollsLeft(): number {
    return this.left;
  }

  /** 칸마다 든 스킬. 빈 칸은 null */
  get slots(): (SkillSummary | null)[] {
    const filled = this.inventory.summary().filter((s) => !s.slotless);
    return Array.from({ length: this.rule.slots }, (_, i) => filled[i] ?? null);
  }

  /** 카드를 뽑는다(능력치로 늘어난 만큼 더). avoid의 카드는 다른 것이 모자랄 때만 나온다. */
  deal(avoid: readonly SkillOffer[] = []): SkillOffer[] {
    const { inventory } = this;
    const total = this.count + this.stats.bonusCards;
    const fused = inventory.fusions.filter((f) => inventory.canFuse(f)).slice(0, total);
    const open = inventory.defs.filter((d) => inventory.canLearn(d));
    const seen = new Set(avoid.map((o) => o.def));
    const picks = this.draw(open.filter((d) => !seen.has(d)), total - fused.length);
    picks.push(...this.draw(open.filter((d) => seen.has(d)), total - fused.length - picks.length));
    return [
      ...fused.map((def) => ({ def, nextLevel: 1, pair: def.from.map((id) => ({ badge: inventory.find(id).badge, mine: true })), fusion: true })),
      ...picks.map((def) => ({ def, nextLevel: inventory.levelOf(def.id) + 1, pair: inventory.partnersOf(def.id).map((p) => ({ badge: p.def.badge, mine: p.mine })), fusion: false })),
    ];
  }

  /** 다시 뽑아도 바뀔 카드가 있는지. */
  canReroll(shown: readonly SkillOffer[]): boolean {
    return this.left > 0 && this.inventory.defs.some((d) => this.inventory.canLearn(d) && !shown.some((o) => o.def === d));
  }

  reroll(shown: readonly SkillOffer[]): SkillOffer[] {
    this.left--;
    return this.deal(shown);
  }

  /** 비중대로 겹치지 않게 뽑는다. 가진 스킬의 짝은 더 자주 나온다. */
  private draw(from: readonly SkillDef[], count: number): SkillDef[] {
    const pool = from.map((def) => ({ def, weight: this.inventory.partnersOf(def.id).some((p) => p.mine) ? this.rule.partnerWeight : 1 }));
    const picks: SkillDef[] = [];
    while (picks.length < count && pool.length > 0) {
      let roll = this.random() * pool.reduce((s, p) => s + p.weight, 0);
      const i = Math.max(0, pool.findIndex((p) => (roll -= p.weight) <= 0));
      picks.push(...pool.splice(i, 1).map((p) => p.def));
    }
    return picks;
  }
}
