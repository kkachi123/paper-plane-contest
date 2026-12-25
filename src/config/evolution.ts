import { planeParts } from './planeParts.js';
import type { EvolutionDef } from './types.js';

/** 레벨 everyLevels마다 비행기에 부품이 하나씩 덧붙고 탄 피해가 오른다. 고른 비행기의 모양은 그대로다. */
export const evolution: EvolutionDef = { everyLevels: 5, damagePerPart: 0.1, parts: planeParts };
