import type { Bounds, RenderKit } from './entities/Entity.js';
import type { Enemy } from './entities/Enemy.js';
import type { Player } from './entities/Player.js';
import type { Projectile } from './entities/Projectile.js';

/** 한 판 동안의 엔티티를 담고, 갱신·정리·그리기 순서를 책임진다. */
export class World {
  readonly enemies: Enemy[] = [];
  readonly projectiles: Projectile[] = [];

  constructor(
    readonly player: Player,
    readonly bounds: Bounds,
  ) {}

  addEnemy(e: Enemy): void {
    this.enemies.push(e);
  }

  addProjectile(p: Projectile): void {
    this.projectiles.push(p);
  }

  update(dt: number): void {
    this.player.update(dt);
    for (const e of this.enemies) e.update(dt, this.bounds);
    for (const p of this.projectiles) p.update(dt, this.bounds);
  }

  /** 죽은 엔티티를 제거한다. 충돌 처리 뒤에 호출한다. */
  cleanup(): void {
    World.removeDead(this.enemies);
    World.removeDead(this.projectiles);
  }

  render(kit: RenderKit): void {
    for (const p of this.projectiles) p.render(kit);
    for (const e of this.enemies) e.render(kit);
    this.player.render(kit);
  }

  private static removeDead(list: { alive: boolean }[]): void {
    let w = 0;
    for (const item of list) if (item.alive) list[w++] = item;
    list.length = w;
  }
}
