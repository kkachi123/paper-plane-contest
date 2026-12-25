import type { GameConfig } from '../../config/types.js';
import type { MovePatternRegistry } from '../movement/MovePatternRegistry.js';
import { Weapon } from '../weapons/Weapon.js';
import { Enemy } from './Enemy.js';
import { Player } from './Player.js';
import { Projectile, type ProjectileSpec } from './Projectile.js';

export interface Difficulty {
  hpMul: number;
  speedMul: number;
}

/** config 데이터로 엔티티를 만든다. 생성 규칙이 한곳에 모인다. */
export class EntityFactory {
  constructor(
    private readonly config: GameConfig,
    private readonly moves: MovePatternRegistry,
  ) {}

  createPlayer(): Player {
    const { world, player, weapon, hit } = this.config;
    return new Player(world.width / 2, world.height * player.yRatio, player, hit, new Weapon(weapon));
  }

  createEnemy(enemyId: string, x: number, difficulty: Difficulty): Enemy {
    const def = this.config.enemies[enemyId];
    if (!def) throw new Error(`Unknown enemy: '${enemyId}'`);
    const move = this.moves.get(def.move)();
    return new Enemy(x, -def.radius, def, move, this.config.hit, difficulty.hpMul, difficulty.speedMul);
  }

  createProjectile(spec: ProjectileSpec): Projectile {
    return new Projectile(spec);
  }
}
