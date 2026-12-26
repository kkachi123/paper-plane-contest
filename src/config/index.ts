import { fx, hit, shots, stage } from './effects.js';
import { boss, bosses } from './bosses.js';
import { cruise } from './cruise.js';
import { elites } from './elites.js';
import { encounters } from './encounters.js';
import { enemies, enemyFire } from './enemies.js';
import { evolution } from './evolution.js';
import { groups } from './groups.js';
import { heat } from './heat.js';
import { itemRule, items } from './items.js';
import { level } from './level.js';
import { momentum } from './momentum.js';
import { music } from './music.js';
import { player } from './player.js';
import { skillRule, skills } from './skills.js';
import { spawn } from './spawn.js';
import { squads } from './squads.js';
import { haptics, sound } from './sounds.js';
import { theme } from './theme.js';
import type { GameConfig } from './types.js';
import { enhanceRule, gold, upgrades } from './upgrades.js';
import { weapon } from './weapon.js';
import { intro, world } from './world.js';

/** 게임 전체 설정을 하나로 모은다. */
export const createConfig = (): GameConfig => ({ world, intro, player, weapon, enemies: { ...enemies, ...bosses }, elites, encounters, boss, heat, enemyFire, spawn, level, evolution, upgrades, enhanceRule, gold, skills, groups, skillRule, shots, hit, fx, cruise, momentum, squads, items, itemRule, stage, sound, music, haptics, theme });
