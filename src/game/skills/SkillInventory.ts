import type { BadgeDef } from '../../config/badges.js';
import type { GroupDef } from '../../config/groups.js';
import type { SkillDef, SkillRuleDef } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { ISkill, SkillContext } from './ISkill.js';
import type { SkillRegistry } from './SkillRegistry.js';

export interface SkillSummary {
  badge: BadgeDef;
  level: number;
  /** 빌드 스킬인지 */
  build: boolean;
  /** 칸을 쓰지 않는지 */
  slotless: boolean;
  /** 천하제일 기술이면 다음에 나갈 힘이 찬 정도(0~1) */
  charge?: number;
}

/** 분류 하나가 지금 얼마나 모였는지 */
export interface GroupState {
  def: GroupDef;
  /** 이 분류의 스킬 레벨을 모두 더한 값 */
  points: number;
  /** 빌드 스킬의 단계. 0이면 아직 없다 */
  stage: number;
}

/** 천하제일 기술에 얼마나 다가갔는지 */
export interface UltimateProgress {
  group: GroupDef;
  /** 정해진 레벨까지 올린 스킬 수와 필요한 수 */
  ready: number;
  need: number;
  /** 앞으로 더 이겨야 하는 보스 수 */
  bossesLeft: number;
}

interface Owned {
  def: SkillDef;
  skill: ISkill;
  level: number;
}

/** 한 판 동안 가진 스킬과 단계, 칸, 분류 점수, 빌드 스킬, 천하제일 기술. 어떤 카드를 보여 줄지는 SkillDraft가 정한다. */
export class SkillInventory {
  private readonly owned = new Map<string, Owned>();
  /** 분류마다 지금 단계와, 켜진 빌드 스킬의 부분들 */
  private readonly builds: { def: GroupDef; stage: number; parts: Map<string, ISkill> }[];

  private bossesBeaten = 0;
  private ultimate: { def: GroupDef; skill: ISkill } | null = null;

  constructor(
    readonly defs: readonly SkillDef[],
    groups: readonly GroupDef[],
    private readonly rule: SkillRuleDef,
    private readonly registry: SkillRegistry,
    private readonly ctx: SkillContext,
  ) {
    this.builds = groups.map((def) => ({ def, stage: 0, parts: new Map() }));
    ctx.events.on('bossDefeated', () => {
      this.bossesBeaten++;
      this.crown();
    });
  }

  levelOf(id: string): number {
    return this.owned.get(id)?.level ?? 0;
  }

  /** 지금 배우거나 한 단계 올릴 수 있는지. 칸이 찼으면 가진 것만 올릴 수 있다. */
  canLearn(def: SkillDef): boolean {
    const mine = this.owned.get(def.id);
    if (mine) return mine.level < def.maxLevel;
    return def.slotless === true || this.used < this.rule.slots;
  }

  find(id: string): SkillDef {
    const def = this.defs.find((d) => d.id === id);
    if (!def) throw new Error(`Unknown skill: '${id}'`);
    return def;
  }

  /** 분류마다 모은 점수. extra를 주면 그 스킬을 한 단계 올렸을 때를 센다. */
  groups(extra?: SkillDef): GroupState[] {
    return this.builds.map(({ def }) => {
      let points = extra?.group === def.id ? 1 : 0;
      for (const o of this.owned.values()) if (o.def.group === def.id) points += o.level;
      return { def, points, stage: Math.min(def.build.stages.length, Math.floor(points / this.rule.stagePoints)) };
    });
  }

  /** 칸이 한 칸 이하로 남고 모두 한 분류일 때만 알려 준다. 이미 얻었거나 섞였으면 null. extra를 주면 그 스킬을 한 단계 올렸을 때를 센다. */
  toUltimate(extra?: SkillDef): UltimateProgress | null {
    const levels = new Map([...this.owned.values()].filter((o) => !o.def.slotless).map((o) => [o.def, o.level]));
    if (extra && !extra.slotless) levels.set(extra, (levels.get(extra) ?? 0) + 1);
    const { slots, ultimateLevel, ultimateBosses } = this.rule;
    const kinds = new Set([...levels.keys()].map((d) => d.group));
    const group = this.builds.find((b) => kinds.has(b.def.id))?.def;
    if (this.ultimate || !group || kinds.size > 1 || levels.size < slots - 1) return null;
    return { group, ready: [...levels.values()].filter((l) => l >= ultimateLevel).length, need: slots, bossesLeft: Math.max(0, ultimateBosses - this.bossesBeaten) };
  }

  learn(def: SkillDef): void {
    let mine = this.owned.get(def.id);
    if (!mine) {
      mine = { def, skill: this.registry.get(def.kind)(def, this.ctx), level: 0 };
      this.owned.set(def.id, mine);
    }
    mine.level = Math.min(def.maxLevel, mine.level + 1);
    mine.skill.onLevel(mine.level);
    this.grow();
    this.crown();
  }

  /** 비행 화면과 결과 화면용: 가진 스킬, 그리고 켜진 빌드 스킬과 천하제일 기술. */
  summary(): SkillSummary[] {
    const top = this.ultimate;
    return [
      ...(top ? [{ badge: top.def.ultimate.badge, level: 0, build: true, slotless: true, charge: top.skill.charge ?? 1 }] : []),
      ...[...this.owned.values()].map(({ def, level }) => ({ badge: def.badge, level, build: false, slotless: def.slotless === true })),
      ...this.builds.filter((b) => b.stage > 0).map(({ def, stage }) => ({ badge: def.build.badge, level: stage, build: true, slotless: true })),
    ];
  }

  update(dt: number): void {
    for (const skill of this.active()) skill.update?.(dt);
  }

  /** 기체 곁을 도는 구체들의 위치. */
  orbs(): Vec2[] {
    return [...this.active()].flatMap((skill) => skill.orbs?.() ?? []);
  }

  dispose(): void {
    for (const skill of this.active()) skill.dispose?.();
    this.owned.clear();
  }

  private get used(): number {
    let n = 0;
    for (const { def } of this.owned.values()) if (!def.slotless) n++;
    return n;
  }

  private *active(): Iterable<ISkill> {
    for (const o of this.owned.values()) yield o.skill;
    for (const b of this.builds) yield* b.parts.values();
    if (this.ultimate) yield this.ultimate.skill;
  }

  /** 다섯 칸이 모두 한 분류이고 정해진 레벨까지 올랐고 보스도 충분히 이겼으면 천하제일 기술을 얻는다. */
  private crown(): void {
    const to = this.toUltimate();
    if (!to || to.ready < to.need || to.bossesLeft > 0) return;
    const { group } = to;
    this.ultimate = { def: group, skill: this.registry.get(group.ultimate.kind)(group.ultimate, this.ctx) };
    this.ctx.events.emit('ultimateGained', { group });
  }

  /** 점수가 찬 분류의 빌드 스킬을 올린다. */
  private grow(): void {
    this.groups().forEach(({ stage }, i) => {
      const build = this.builds[i];
      while (build.stage < stage) {
        build.stage++;
        for (const part of build.def.build.parts) {
          if (part.from > build.stage) continue;
          let skill = build.parts.get(part.id);
          if (!skill) build.parts.set(part.id, (skill = this.registry.get(part.kind)(part, this.ctx)));
          skill.onLevel(build.stage - part.from + 1);
        }
        this.ctx.events.emit('buildRaised', { group: build.def, stage: build.stage });
      }
    });
  }
}
