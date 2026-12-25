import { fx, hit, shots, stage } from './effects.js';
import { elites, enemies } from './enemies.js';
import { evolution } from './evolution.js';
import { level } from './level.js';
import { player } from './player.js';
import { skills } from './skills.js';
import { spawn } from './spawn.js';
import { theme } from './theme.js';
import type { GameConfig } from './types.js';
import { weapon } from './weapon.js';
import { intro, world } from './world.js';

/** 게임 전체 설정을 하나로 모은다. */
export const createConfig = (): GameConfig => ({ world, intro, player, weapon, enemies, elites, spawn, level, evolution, skills, shots, hit, fx, stage, theme });
