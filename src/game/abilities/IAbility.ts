import type { AbilityDef } from '../../config/closet.js';
import { Registry } from '../../core/Registry.js';
import type { SkillContext } from '../skills/ISkill.js';
import type { CruiseSystem } from '../systems/CruiseSystem.js';
import type { LevelSystem } from '../systems/LevelSystem.js';

/** 능력이 한 판 동안 손댈 수 있는 것들. 스킬이 쓰는 것에 레벨과 비행 속도를 더했다. */
export interface AbilityContext extends SkillContext {
  level: LevelSystem;
  cruise: CruiseSystem;
}

/** 비행기의 특수 능력 하나. 판이 시작될 때 만들어지고, 매 프레임 일하는 것만 update를 둔다. */
export interface IAbility {
  update?(dt: number): void;
}

export type AbilityFactory = (def: AbilityDef, ctx: AbilityContext) => IAbility;

export class AbilityRegistry extends Registry<AbilityFactory> {
  constructor() {
    super('ability kind');
  }
}

export const num = (def: AbilityDef, key: string): number => {
  const v = def.params[key];
  if (typeof v !== 'number') throw new Error(`Ability '${def.kind}': param '${key}' must be a number`);
  return v;
};

export const str = (def: AbilityDef, key: string): string => {
  const v = def.params[key];
  if (typeof v !== 'string') throw new Error(`Ability '${def.kind}': param '${key}' must be a string`);
  return v;
};
