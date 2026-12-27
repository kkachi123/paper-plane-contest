import type { EventBus } from '../../core/EventBus.js';
import type { Enemy } from '../entities/Enemy.js';
import type { Player } from '../entities/Player.js';
import type { Vec2 } from '../../core/math.js';
import type { PlayerStats } from '../PlayerStats.js';
import type { RunEvents } from '../RunEvents.js';

/**
 * 피해 주기와 그 결과 알림을 한곳에서 처리한다.
 * 탄, 회전 구체, 몸통 충돌 등 어디서 피해를 주든 처치·피격 이벤트가 똑같이 나간다(DRY).
 */
export class CombatService {
  constructor(
    private readonly events: EventBus<RunEvents>,
    private readonly stats: PlayerStats,
  ) {}

  damageEnemy(enemy: Enemy, amount: number): void {
    if (enemy.takeDamage(amount) && !enemy.alive) this.events.emit('enemyKilled', { enemy });
  }

  /** 둘레의 적을 한꺼번에 때린다. except는 뺄 적의 id. */
  blast(enemies: readonly Enemy[], { x, y }: Vec2, reach: number, amount: number, except?: number): void {
    for (const e of enemies) if (e.alive && e.inPlay && e.id !== except && Math.hypot(e.x - x, e.y - y) < reach + e.radius) this.damageEnemy(e, amount);
  }

  /** 적을 느려지게 하고 그동안 더 아프게 맞게 한다. 시간과 피해는 능력치를 따른다. */
  chill(enemy: Enemy, sec: number, slow: number, weak: number): void {
    enemy.chill(sec * this.stats.chillSecMul, slow, weak + this.stats.bonusWeak);
  }

  /** cause: 맞은 원인(적 이름). */
  damagePlayer(player: Player, amount: number, cause: string): boolean {
    if (!player.takeDamage(amount)) return false;
    this.events.emit('playerHit', { hp: player.hp, cause });
    if (!player.alive) this.events.emit('playerDied', { cause });
    return true;
  }
}
