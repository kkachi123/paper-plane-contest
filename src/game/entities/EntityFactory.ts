import type { EliteDef, EnemyDef, GameConfig } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { MovePatternRegistry } from '../movement/MovePatternRegistry.js';
import type { PlayerStats } from '../PlayerStats.js';
import { EnemyArsenal } from '../weapons/EnemyArsenal.js';
import { EnemyGun } from '../weapons/EnemyGun.js';
import type { ShotPatternRegistry } from '../weapons/ShotPatternRegistry.js';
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
    private readonly shotPatterns: ShotPatternRegistry,
  ) {}

  createPlayer(stats: PlayerStats, height: number): Player {
    const { world, player, weapon } = this.config;
    return new Player(world.width / 2, height * player.yRatio, player, new Weapon(weapon, stats), stats);
  }

  /** 적 id로 데이터를 찾는다. elite를 주면 그 적에 엘리트 배율을 덧씌운다. */
  resolveEnemy(id: string, elite?: EliteDef): EnemyDef {
    const base = this.config.enemies[id];
    if (!base) throw new Error(`Unknown enemy: '${id}'`);
    if (!elite) return base;
    return {
      ...base,
      name: `${elite.title} ${base.name}`,
      hp: base.hp * elite.hpMul,
      radius: base.radius * elite.radiusMul,
      xp: base.xp * elite.xpMul,
      gold: base.gold * elite.goldMul,
      move: elite.move,
      moveParams: elite.moveParams,
      holds: true,
      tier: 'elite',
    };
  }

  createEnemy(enemyId: string, x: number, difficulty: Difficulty, target: Vec2, elite?: EliteDef): Enemy {
    const def = this.resolveEnemy(enemyId, elite);
    const move = this.moves.get(def.move)(def.moveParams);
    return new Enemy(x, -def.radius * 1.4, def, move, this.config.hit, difficulty.hpMul, difficulty.speedMul, this.arm(def), target);
  }

  /** 쏘는 적의 공격 묶음. 쏘지 않는 적이면 null. */
  private arm({ guns, switchSec }: EnemyDef): EnemyArsenal | null {
    if (!guns?.length) return null;
    return new EnemyArsenal(guns.map((g) => new EnemyGun(g, this.shotPatterns.get(g.pattern), this.config.enemyFire)), switchSec ?? Infinity);
  }

  createProjectile(spec: ProjectileSpec): Projectile {
    return new Projectile(spec);
  }
}
