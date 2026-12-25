import type { SkillDef } from '../../config/types.js';
import { num, type ISkill, type SkillContext } from './ISkill.js';

/** 최대 체력을 늘리고 체력을 회복한다. */
export class RepairSkill implements ISkill {
  constructor(
    readonly def: SkillDef,
    private readonly ctx: SkillContext,
  ) {}

  onLevel(level: number): void {
    this.ctx.stats.bonusMaxHp = num(this.def, 'maxHp') * level;
    const p = this.ctx.world.player;
    p.health.heal(num(this.def, 'heal'), p.maxHp);
  }
}
