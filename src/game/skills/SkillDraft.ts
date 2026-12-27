import type { GroupDef } from '../../config/groups.js';
import type { SkillDef, SkillRuleDef } from '../../config/types.js';
import type { PlayerStats } from '../PlayerStats.js';
import type { GroupState, SkillInventory, SkillSummary } from './SkillInventory.js';

/** 레벨업 카드 한 장. */
export interface SkillOffer {
  def: SkillDef;
  /** 고르면 될 단계 */
  nextLevel: number;
  /** 고르면 분류 점수가 어떻게 바뀌는지. 분류가 없는 스킬이면 null */
  group: { def: GroupDef; from: number; to: number; /** 이 카드로 오르는 빌드 스킬의 단계. 오르지 않으면 0 */ raised: number } | null;
}

/** 레벨업 때 어떤 카드를 보여 줄지 정한다. 어느 분류든 고르게 나온다. */
export class SkillDraft {
  private left: number;
  /** 늘 한 장은 나오는 분류 */
  private favored: string | null = null;
  /** 이 분류의 카드만 나오는 차례와 남은 횟수 */
  private opening: { group: string; hands: number } | null = null;
  /** 지금 펼친 카드가 한 분류만 나오는 차례이면 그 분류 */
  private only: string | null = null;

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

  /** 이제부터 이 분류의 카드가 적어도 한 장은 나온다. */
  favor(group: string): void {
    this.favored = group;
  }

  /** 앞으로 hands번은 이 분류의 카드만 나온다. */
  openWith(group: string, hands: number): void {
    this.opening = { group, hands };
  }

  /** 고를 차례가 되어 카드를 새로 펼친다. */
  deal(): SkillOffer[] {
    this.only = null;
    if (this.opening && this.opening.hands > 0) {
      this.opening.hands--;
      this.only = this.opening.group;
    }
    return this.hand();
  }

  /** 카드를 뽑는다(능력치로 늘어난 만큼 더). 칸을 쓰지 않는 강화는 늘 맨 아래에 둔다. avoid의 카드는 다른 것이 모자랄 때만 나온다. */
  private hand(avoid: readonly SkillOffer[] = []): SkillOffer[] {
    const total = this.count + this.stats.bonusCards;
    const { open } = this;
    const seen = new Set(avoid.map((o) => o.def));
    const fresh = open.filter((d) => !seen.has(d));
    const picks = this.draw(fresh, total);
    picks.push(...this.draw(open.filter((d) => seen.has(d)), total - picks.length));
    this.keepFavor(picks, fresh, open);
    return [...picks.filter((d) => !d.slotless), ...picks.filter((d) => d.slotless)].map((def) => this.offer(def));
  }

  /** 다시 뽑아도 바뀔 카드가 있는지. */
  canReroll(shown: readonly SkillOffer[]): boolean {
    return this.left > 0 && this.open.some((d) => !shown.some((o) => o.def === d));
  }

  reroll(shown: readonly SkillOffer[]): SkillOffer[] {
    this.left--;
    return this.hand(shown);
  }

  /** 지금 뽑을 수 있는 카드 */
  private get open(): SkillDef[] {
    const all = this.inventory.defs.filter((d) => this.inventory.canLearn(d));
    const mine = all.filter((d) => d.group === this.only);
    return this.only !== null && mine.length > 0 ? mine : all;
  }

  /** 늘 나와야 하는 분류가 빠졌으면 한 장을 바꿔 넣는다. 이왕이면 방금 보지 않은 것으로. */
  private keepFavor(picks: SkillDef[], ...pools: readonly SkillDef[][]): void {
    const wanted = (d: SkillDef): boolean => d.group === this.favored;
    if (this.favored === null || picks.some(wanted)) return;
    const from = pools.map((pool) => pool.filter(wanted)).find((pool) => pool.length > 0);
    if (from) picks.splice(0, 1, ...this.draw(from, 1));
  }

  private offer(def: SkillDef): SkillOffer {
    const { inventory } = this;
    const i = this.groups.findIndex((g) => g.def.id === def.group);
    const [now, then] = [this.groups[i], inventory.groups(def)[i]];
    return {
      def,
      nextLevel: inventory.levelOf(def.id) + 1,
      group: now ? { def: now.def, from: now.points, to: then.points, raised: then.stage > now.stage ? then.stage : 0 } : null,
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
