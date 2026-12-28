import { circlesOverlap } from '../../core/math.js';
/** 충돌을 판정하고 피해는 CombatService에 맡긴다. */
export class CollisionSystem {
    constructor(world, combat, events) {
        this.world = world;
        this.combat = combat;
        this.events = events;
    }
    update() {
        this.playerShots();
        this.hostileShots();
        this.bodies();
        for (const e of this.world.enemies)
            if (e.escaped)
                this.events.emit('enemyEscaped', { enemy: e });
    }
    playerShots() {
        for (const p of this.world.projectiles) {
            if (!p.alive || p.hostile || p.spec.hollow)
                continue;
            for (const e of this.world.enemies) {
                if (!e.alive || !e.inPlay || p.hasHit(e.id))
                    continue;
                if (!circlesOverlap(p.x, p.y, p.radius, e.x, e.y, e.radius))
                    continue;
                p.onHit(e.id);
                this.events.emit('projectileHit', { projectile: p, enemy: e });
                if (p.spec.strike)
                    p.spec.strike(e, p);
                else
                    this.combat.damageEnemy(e, p.damage);
                if (p.alive)
                    continue;
                this.events.emit('projectileSpent', { projectile: p, enemy: e });
                break;
            }
        }
    }
    hostileShots() {
        const pl = this.world.player;
        for (const p of this.world.projectiles) {
            if (!p.alive || !p.hostile || !pl.alive)
                continue;
            if (!circlesOverlap(p.x, p.y, p.radius, pl.x, pl.y, pl.radius))
                continue;
            p.alive = false;
            this.combat.damagePlayer(pl, p.damage, p.spec.owner ?? p.spec.tag);
        }
    }
    bodies() {
        const pl = this.world.player;
        for (const e of this.world.enemies) {
            if (!pl.alive)
                return;
            if (!e.alive || !circlesOverlap(pl.x, pl.y, pl.radius, e.x, e.y, e.radius))
                continue;
            if (!this.combat.damagePlayer(pl, e.def.contactDamage, e.def.name))
                continue;
            if (e.tier === 'normal')
                e.alive = false;
        }
    }
}
