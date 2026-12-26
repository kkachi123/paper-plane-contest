import type { World } from '../World.js';

/** 공격을 가진 적이 화면 안에 있으면 기체를 향해 쏘게 한다. */
export class EnemyGunSystem {
  constructor(private readonly world: World) {}

  update(dt: number): void {
    const target = this.world.player;
    for (const e of this.world.enemies) {
      if (!e.arsenal || !e.alive || e.y < 0) continue;
      e.arsenal.update(dt * e.tempo * this.world.foePace, e, target, (spec) => this.world.fire({ ...spec, owner: e.def.name }));
    }
  }
}
