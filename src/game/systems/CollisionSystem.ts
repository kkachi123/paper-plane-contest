import type { EventBus } from '../../core/EventBus.js';
import { circlesOverlap } from '../../core/math.js';
import type { RunEvents } from '../RunEvents.js';
import type { World } from '../World.js';

/** 탄과 적, 적과 기체의 충돌을 판정하고 결과를 이벤트로 알린다. */
export class CollisionSystem {
  constructor(
    private readonly world: World,
    private readonly events: EventBus<RunEvents>,
  ) {}

  update(): void {
    this.projectilesVsEnemies();
    this.enemiesVsPlayer();
    for (const e of this.world.enemies) if (e.escaped) this.events.emit('enemyEscaped', { enemy: e });
  }

  private projectilesVsEnemies(): void {
    for (const p of this.world.projectiles) {
      if (!p.alive) continue;
      for (const e of this.world.enemies) {
        if (!e.alive || p.hasHit(e.id)) continue;
        if (!circlesOverlap(p.x, p.y, p.radius, e.x, e.y, e.radius)) continue;
        e.takeDamage(p.damage);
        p.onHit(e.id);
        if (!e.alive) this.events.emit('enemyKilled', { enemy: e });
        if (!p.alive) break;
      }
    }
  }

  private enemiesVsPlayer(): void {
    const pl = this.world.player;
    if (!pl.alive) return;
    for (const e of this.world.enemies) {
      if (!e.alive || !circlesOverlap(pl.x, pl.y, pl.radius, e.x, e.y, e.radius)) continue;
      if (!pl.takeDamage(e.def.contactDamage)) continue;
      e.alive = false;
      this.events.emit('playerHit', { hp: pl.hp, by: e });
      if (!pl.alive) {
        this.events.emit('playerDied', { by: e });
        return;
      }
    }
  }
}
