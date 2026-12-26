import type { BadgeDef } from '../../config/badges.js';
import type { FusionDef, SkillDef, SkillRuleDef } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { ISkill, SkillContext } from './ISkill.js';
import type { SkillRegistry } from './SkillRegistry.js';

export interface SkillSummary {
  badge: BadgeDef;
  level: number;
  /** 합체한 스킬인지 */
  fused: boolean;
  /** 칸을 쓰지 않는지 */
  slotless: boolean;
}

interface Owned {
  skill: ISkill;
  level: number;
  /** 합체에 들어가 더는 따로 세지 않는다. 효과는 그대로 이어진다 */
  merged: boolean;
}

/** 한 판 동안 가진 스킬과 단계, 칸, 합체. 어떤 카드를 보여 줄지는 SkillDraft가 정한다. */
export class SkillInventory {
  private readonly owned = new Map<string, Owned>();
  /** 스킬 id → 짝을 이루는 합체들 */
  private readonly recipes = new Map<string, FusionDef[]>();

  constructor(
    readonly defs: readonly SkillDef[],
    readonly fusions: readonly FusionDef[],
    private readonly rule: SkillRuleDef,
    private readonly registry: SkillRegistry,
    private readonly ctx: SkillContext,
  ) {
    for (const f of fusions) for (const id of f.from) this.recipes.set(id, [...(this.recipes.get(id) ?? []), f]);
  }

  levelOf(id: string): number {
    return this.owned.get(id)?.level ?? 0;
  }

  /** 지금 배우거나 한 단계 올릴 수 있는지. 칸이 찼으면 가진 것만 올릴 수 있다. */
  canLearn(def: SkillDef): boolean {
    const mine = this.owned.get(def.id);
    if (mine) return !mine.merged && mine.level < def.maxLevel;
    return def.slotless === true || this.used < this.rule.slots;
  }

  /** 재료를 모두 가졌고 하나라도 최대 단계인지. */
  canFuse({ id, from }: FusionDef): boolean {
    if (this.owned.has(id)) return false;
    const parents = from.map((p) => this.owned.get(p));
    return parents.every((p) => p && !p.merged) && parents.some((p) => p && p.level >= p.skill.def.maxLevel);
  }

  /** 이 스킬과 합체할 수 있는 짝들과, 지금 가지고 있는지. */
  partnersOf(id: string): { def: SkillDef; mine: boolean }[] {
    return (this.recipes.get(id) ?? []).flatMap((f) => f.from.filter((p) => p !== id)).map((p) => {
      const o = this.owned.get(p);
      return { def: this.find(p), mine: o !== undefined && !o.merged };
    });
  }

  find(id: string): SkillDef {
    const def = this.defs.find((d) => d.id === id);
    if (!def) throw new Error(`Unknown skill: '${id}'`);
    return def;
  }

  learn(def: SkillDef): void {
    this.raise(def);
    const fusion = this.fusions.find((f) => f.id === def.id);
    if (!fusion) return;
    for (const id of fusion.from) {
      const parent = this.find(id);
      while (this.levelOf(id) < parent.maxLevel) this.raise(parent);
      const o = this.owned.get(id);
      if (o) o.merged = true;
    }
    this.ctx.events.emit('skillFused', { def: fusion });
  }

  /** 비행 화면과 결과 화면용: 칸에 보이는 스킬의 아이콘과 단계. */
  summary(): SkillSummary[] {
    return [...this.owned.values()].filter((e) => !e.merged).map(({ skill, level }) => ({ badge: skill.def.badge, level, fused: skill.def.type === 'fusion', slotless: skill.def.slotless === true }));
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

  private get used(): number {
    let n = 0;
    for (const { merged, skill } of this.owned.values()) if (!merged && !skill.def.slotless) n++;
    return n;
  }

  private raise(def: SkillDef): void {
    let entry = this.owned.get(def.id);
    if (!entry) {
      entry = { skill: this.registry.get(def.kind)(def, this.ctx), level: 0, merged: false };
      this.owned.set(def.id, entry);
    }
    entry.level = Math.min(def.maxLevel, entry.level + 1);
    entry.skill.onLevel(entry.level);
  }
}
