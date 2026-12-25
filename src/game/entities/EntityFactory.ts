import type { EnemyDef, GameConfig } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { MovePatternRegistry } from '../movement/MovePatternRegistry.js';
import type { PlayerStats } from '../PlayerStats.js';
import { EnemyGun } from '../weapons/EnemyGun.js';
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

  createPlayer(stats: PlayerStats): Player {
    const { world, player, weapon, hit } = this.config;
    return new Player(world.width / 2, world.height * player.yRatio, player, hit, new Weapon(weapon, stats), stats);
  }

  /** 적 id 또는 엘리트 id를 받아 실제 적 데이터를 돌려준다. 엘리트는 바탕 적에 배율을 덧씌운다. */
  resolveEnemy(id: string): EnemyDef {
    const plain = this.config.enemies[id];
    if (plain) return plain;
    const elite = this.config.elites[id];
    if (!elite) throw new Error(`Unknown enemy: '${id}'`);
    const base = this.config.enemies[elite.base];
    if (!base) throw new Error(`Unknown elite base: '${elite.base}'`);
    return {
      ...base,
      id: elite.id,
      hp: base.hp * elite.hpMul,
      radius: base.radius * elite.radiusMul,
      score: base.score * elite.scoreMul,
      xp: base.xp * elite.xpMul,
      move: elite.move,
      moveParams: elite.moveParams,
      holds: true,
      elite: true,
    };
  }

  createEnemy(enemyId: string, x: number, difficulty: Difficulty, target: Vec2): Enemy {
    const def = this.resolveEnemy(enemyId);
    const move = this.moves.get(def.move)(def.moveParams);
    const gun = def.gun ? new EnemyGun(def.gun) : null;
    return new Enemy(x, -def.radius, def, move, this.config.hit, difficulty.hpMul, difficulty.speedMul, gun, target);
  }

  createProjectile(spec: ProjectileSpec): Projectile {
    return new Projectile(spec);
  }
}
