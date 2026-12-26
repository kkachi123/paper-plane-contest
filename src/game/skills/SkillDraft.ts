import type { GroupDef } from '../../config/groups.js';
import type { SkillDef, SkillRuleDef } from '../../config/types.js';
import type { PlayerStats } from '../PlayerStats.js';
import type { GroupState, SkillInventory, SkillSummary, UltimateProgress } from './SkillInventory.js';

/** 레벨업 카드 한 장. */
export interface SkillOffer {
  def: SkillDef;
  /** 고르면 될 단계 */
  nextLevel: number;
  /** 고르면 분류 점수가 어떻게 바뀌는지. 분류가 없는 스킬이면 null */
  group: { def: GroupDef; from: number; to: number; /** 이 카드로 오르는 빌드 스킬의 단계. 오르지 않으면 0 */ raised: number } | null;
  /** 이 카드로 천하제일 기술이 열리면 그 이름 */
  ultimate: string | null;
}

/** 레벨업 때 어떤 카드를 보여 줄지 정한다. 어느 분류든 고르게 나온다. */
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

  /** 분류마다 모은 점수 */
  get groups(): GroupState[] {
    return this.inventory.groups();
  }

  /** 천하제일 기술에 얼마나 다가갔는지. 아직 멀거나 이미 얻었으면 null */
  get toUltimate(): UltimateProgress | null {
    return this.inventory.toUltimate();
  }

  /** 카드를 뽑는다(능력치로 늘어난 만큼 더). avoid의 카드는 다른 것이 모자랄 때만 나온다. */
  deal(avoid: readonly SkillOffer[] = []): SkillOffer[] {
    const total = this.count + this.stats.bonusCards;
    const open = this.inventory.defs.filter((d) => this.inventory.canLearn(d));
    const seen = new Set(avoid.map((o) => o.def));
    const picks = this.draw(open.filter((d) => !seen.has(d)), total);
    picks.push(...this.draw(open.filter((d) => seen.has(d)), total - picks.length));
    return picks.map((def) => this.offer(def));
  }

  /** 다시 뽑아도 바뀔 카드가 있는지. */
  canReroll(shown: readonly SkillOffer[]): boolean {
    return this.left > 0 && this.inventory.defs.some((d) => this.inventory.canLearn(d) && !shown.some((o) => o.def === d));
  }

  reroll(shown: readonly SkillOffer[]): SkillOffer[] {
    this.left--;
    return this.deal(shown);
  }

  private offer(def: SkillDef): SkillOffer {
    const { inventory } = this;
    const i = this.groups.findIndex((g) => g.def.id === def.group);
    const [now, then] = [this.groups[i], inventory.groups(def)[i]];
    const top = inventory.toUltimate(def);
    return {
      def,
      nextLevel: inventory.levelOf(def.id) + 1,
      group: now ? { def: now.def, from: now.points, to: then.points, raised: then.stage > now.stage ? then.stage : 0 } : null,
      ultimate: top && top.ready === top.need && top.bossesLeft === 0 ? top.group.ultimate.name : null,
    };
  }

  /** 겹치지 않게 고르게 뽑는다. */
  private draw(from: readonly SkillDef[], count: number): SkillDef[] {
    const pool = [...from];
    const picks: SkillDef[] = [];
    while (picks.length < count && pool.length > 0) picks.push(...pool.splice(Math.floor(this.random() * pool.length), 1));
    return picks;
  }
}
