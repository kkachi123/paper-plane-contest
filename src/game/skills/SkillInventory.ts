import type { BadgeDef } from '../../config/badges.js';
import type { SkillDef } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { ISkill, SkillContext } from './ISkill.js';
import type { SkillRegistry } from './SkillRegistry.js';

export interface SkillSummary {
  badge: BadgeDef;
  level: number;
}

/** 레벨업 카드 한 장. */
export interface SkillOffer {
  def: SkillDef;
  /** 고르면 될 단계 */
  nextLevel: number;
}

/** 한 판 동안 가진 스킬과 단계. 카드 제시, 배우기, 매 프레임 실행을 맡는다. */
export class SkillInventory {
  private readonly owned = new Map<string, { skill: ISkill; level: number }>();

  constructor(
    private readonly defs: readonly SkillDef[],
    private readonly registry: SkillRegistry,
    private readonly ctx: SkillContext,
    private readonly random: () => number = Math.random,
  ) {}

  levelOf(id: string): number {
    return this.owned.get(id)?.level ?? 0;
  }

  /** 최대 단계가 아닌 스킬 중 count개(능력치로 늘어난 만큼 더)를 무작위로 고른다. */
  offers(count: number): SkillOffer[] {
    const open = this.defs.filter((d) => this.levelOf(d.id) < d.maxLevel);
    for (let i = open.length - 1; i > 0; i--) {
      const j = Math.floor(this.random() * (i + 1));
      [open[i], open[j]] = [open[j], open[i]];
    }
    const picks = open.slice(0, count + this.ctx.stats.bonusCards);
    return picks.map((def) => ({ def, nextLevel: this.levelOf(def.id) + 1 }));
  }

  learn(def: SkillDef): void {
    let entry = this.owned.get(def.id);
    if (!entry) {
      entry = { skill: this.registry.get(def.kind)(def, this.ctx), level: 0 };
      this.owned.set(def.id, entry);
    }
    entry.level = Math.min(def.maxLevel, entry.level + 1);
    entry.skill.onLevel(entry.level);
  }

  /** 결과 화면용: 가진 스킬의 아이콘과 단계. */
  summary(): SkillSummary[] {
    return [...this.owned.values()].map((e) => ({ badge: e.skill.def.badge, level: e.level }));
  }

  update(dt: number): void {
    for (const e of this.owned.values()) e.skill.update?.(dt);
  }

  /** 기체 곁을 도는 구체들의 위치. */
  orbs(): Vec2[] {
    return [...this.owned.values()].flatMap((e) => e.skill.orbs?.() ?? []);
  }

  dispose(): void {
    for (const e of this.owned.values()) e.skill.dispose?.();
    this.owned.clear();
  }
}
