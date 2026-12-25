import type { EventBus } from '../../core/EventBus.js';
import type { SkillDef } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { EntityFactory } from '../entities/EntityFactory.js';
import type { PlayerStats } from '../PlayerStats.js';
import type { RunEvents } from '../RunEvents.js';
import type { CombatService } from '../systems/CombatService.js';
import type { World } from '../World.js';

/** 스킬이 한 판 동안 손댈 수 있는 것들. 스킬은 이것만 알고 씬이나 다른 스킬은 모른다. */
export interface SkillContext {
  world: World;
  stats: PlayerStats;
  events: EventBus<RunEvents>;
  factory: EntityFactory;
  combat: CombatService;
}

/**
 * 스킬 하나. 레벨업 때 고르면 단계가 오르고 onLevel이 불린다.
 * 매 프레임 일하는 스킬(추가 무기)만 update를 구현하고, 기체 곁에 보여 줄 것이 있으면 orbs로 위치만 알려 준다.
 */
export interface ISkill {
  readonly def: SkillDef;
  onLevel(level: number): void;
  update?(dt: number): void;
  orbs?(): Vec2[];
  dispose?(): void;
}

/** kind 이름으로 등록하는 스킬 생성 함수. */
export type SkillFactory = (def: SkillDef, ctx: SkillContext) => ISkill;

/** params에서 숫자를 꺼낸다. 빠졌거나 숫자가 아니면 바로 알린다. */
export const num = (def: SkillDef, key: string): number => {
  const v = def.params[key];
  if (typeof v !== 'number') throw new Error(`Skill '${def.id}': param '${key}' must be a number`);
  return v;
};

export const str = (def: SkillDef, key: string): string => {
  const v = def.params[key];
  if (typeof v !== 'string') throw new Error(`Skill '${def.id}': param '${key}' must be a string`);
  return v;
};

export const DEG = Math.PI / 180;
