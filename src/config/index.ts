import { elites, enemies } from './enemies.js';
import { level } from './level.js';
import { player } from './player.js';
import { hit, score } from './score.js';
import { skills } from './skills.js';
import { spawn } from './spawn.js';
import { theme } from './theme.js';
import type { GameConfig } from './types.js';
import { weapon } from './weapon.js';
import { world } from './world.js';

/** 게임 전체 설정을 하나로 모은다. */
export const createConfig = (): GameConfig => ({ world, player, weapon, enemies, elites, spawn, level, skills, score, hit, theme });
