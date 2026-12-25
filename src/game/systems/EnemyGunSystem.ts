import type { EntityFactory } from '../entities/EntityFactory.js';
import type { World } from '../World.js';

/** 공격을 가진 적이 화면 안에 있으면 기체를 향해 쏘게 한다. */
export class EnemyGunSystem {
  constructor(
    private readonly world: World,
    private readonly factory: EntityFactory,
  ) {}

  update(dt: number): void {
    const target = this.world.player;
    for (const e of this.world.enemies) {
      if (!e.arsenal || !e.alive || e.y < 0) continue;
      e.arsenal.update(dt * e.tempo, e, target, (spec) => this.world.addProjectile(this.factory.createProjectile({ ...spec, owner: e.def.name })));
    }
  }
}
