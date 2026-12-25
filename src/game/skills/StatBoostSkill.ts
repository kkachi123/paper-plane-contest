import type { SkillDef } from '../../config/types.js';
import { isStatKey, type StatKey } from '../PlayerStats.js';
import { num, str, type ISkill, type SkillContext } from './ISkill.js';

/** 능력치 배율을 단계마다 올린다(화력 강화, 속사). 어떤 배율인지는 데이터가 정한다. */
export class StatBoostSkill implements ISkill {
  private readonly stat: StatKey;
  private readonly perLevel: number;

  constructor(
    readonly def: SkillDef,
    private readonly ctx: SkillContext,
  ) {
    const stat = str(def, 'stat');
    if (!isStatKey(stat)) throw new Error(`Skill '${def.id}': unknown stat '${stat}'`);
    this.stat = stat;
    this.perLevel = num(def, 'perLevel');
  }

  onLevel(level: number): void {
    this.ctx.stats[this.stat] = 1 + this.perLevel * level;
  }
}
