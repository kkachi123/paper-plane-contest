import { Registry } from '../../core/Registry.js';
import { HomingSkill } from './HomingSkill.js';
import type { SkillFactory } from './ISkill.js';
import { MultiShotSkill } from './MultiShotSkill.js';
import { OrbitSkill } from './OrbitSkill.js';
import { PierceSkill } from './PierceSkill.js';
import { RepairSkill } from './RepairSkill.js';
import { SplitSkill } from './SplitSkill.js';
import { StatBoostSkill } from './StatBoostSkill.js';

export class SkillRegistry extends Registry<SkillFactory> {
  constructor() {
    super('skill kind');
  }
}

/** 스킬 동작(kind) 등록. 새 동작은 ISkill 구현을 만들고 여기 한 줄 추가. */
export const registerSkills = (skills: SkillRegistry): void => {
  skills
    .register('statBoost', (d, c) => new StatBoostSkill(d, c))
    .register('multiShot', (d, c) => new MultiShotSkill(d, c))
    .register('pierce', (d, c) => new PierceSkill(d, c))
    .register('split', (d, c) => new SplitSkill(d, c))
    .register('orbit', (d, c) => new OrbitSkill(d, c))
    .register('homing', (d, c) => new HomingSkill(d, c))
    .register('repair', (d, c) => new RepairSkill(d, c));
};
