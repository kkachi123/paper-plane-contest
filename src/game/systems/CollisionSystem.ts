import type { EventBus } from '../../core/EventBus.js';
import { circlesOverlap } from '../../core/math.js';
import type { RunEvents } from '../RunEvents.js';
import type { World } from '../World.js';
import type { CombatService } from './CombatService.js';

/** 충돌을 판정하고 피해는 CombatService에 맡긴다. */
export class CollisionSystem {
  constructor(
    private readonly world: World,
    private readonly combat: CombatService,
    private readonly events: EventBus<RunEvents>,
  ) {}

  update(): void {
    this.playerShots();
    this.hostileShots();
    this.bodies();
    for (const e of this.world.enemies) if (e.escaped) this.events.emit('enemyEscaped', { enemy: e });
  }

  private playerShots(): void {
    for (const p of this.world.projectiles) {
      if (!p.alive || p.hostile || p.spec.hollow) continue;
      for (const e of this.world.enemies) {
        if (!e.alive || !e.inPlay || p.hasHit(e.id)) continue;
        if (!circlesOverlap(p.x, p.y, p.radius, e.x, e.y, e.radius)) continue;
        p.onHit(e.id);
        this.events.emit('projectileHit', { projectile: p, enemy: e });
        if (p.spec.strike) p.spec.strike(e, p);
        else this.combat.damageEnemy(e, p.damage);
        if (p.alive) continue;
        this.events.emit('projectileSpent', { projectile: p, enemy: e });
        break;
      }
    }
  }

  private hostileShots(): void {
    const pl = this.world.player;
    for (const p of this.world.projectiles) {
      if (!p.alive || !p.hostile || !pl.alive) continue;
      if (!circlesOverlap(p.x, p.y, p.radius, pl.x, pl.y, pl.radius)) continue;
      p.alive = false;
      this.combat.damagePlayer(pl, p.damage, p.spec.owner ?? p.spec.tag);
    }
  }

  private bodies(): void {
    const pl = this.world.player;
    for (const e of this.world.enemies) {
      if (!pl.alive) return;
      if (!e.alive || !circlesOverlap(pl.x, pl.y, pl.radius, e.x, e.y, e.radius)) continue;
      if (!this.combat.damagePlayer(pl, e.def.contactDamage, e.def.name)) continue;
      if (e.tier === 'normal') e.alive = false;
    }
  }
}
