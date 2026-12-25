import type { EventBus } from '../../core/EventBus.js';
import type { Enemy } from '../entities/Enemy.js';
import type { Player } from '../entities/Player.js';
import type { RunEvents } from '../RunEvents.js';

/**
 * 피해 주기와 그 결과 알림을 한곳에서 처리한다.
 * 탄, 회전 구체, 몸통 충돌 등 어디서 피해를 주든 처치·피격 이벤트가 똑같이 나간다(DRY).
 */
export class CombatService {
  constructor(private readonly events: EventBus<RunEvents>) {}

  damageEnemy(enemy: Enemy, amount: number): void {
    if (enemy.takeDamage(amount) && !enemy.alive) this.events.emit('enemyKilled', { enemy });
  }

  /** cause: 플레이 기록에 남길 피격 원인(적 id 또는 'enemyBullet'). */
  damagePlayer(player: Player, amount: number, cause: string): boolean {
    if (!player.takeDamage(amount)) return false;
    this.events.emit('playerHit', { hp: player.hp, cause });
    if (!player.alive) this.events.emit('playerDied', { cause });
    return true;
  }
}
