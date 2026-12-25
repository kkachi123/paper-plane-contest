import { clamp, lerp } from '../../core/math.js';
import type { SpawnDef, SpawnEntry } from '../../config/types.js';
import type { Difficulty, EntityFactory } from '../entities/EntityFactory.js';
import type { World } from '../World.js';

/** 시간이 지날수록 짧아지는 간격으로 spawn 표에 따라 적을 만든다. */
export class SpawnSystem {
  private timer = 0;

  constructor(
    private readonly def: SpawnDef,
    private readonly factory: EntityFactory,
    private readonly world: World,
    private readonly random: () => number = Math.random,
  ) {}

  update(dt: number, elapsed: number): void {
    this.timer -= dt;
    if (this.timer > 0) return;
    this.timer += this.interval(elapsed);
    const entry = this.pick(elapsed);
    if (!entry) return;
    const pad = this.def.edgePadding;
    const x = lerp(pad, this.world.bounds.width - pad, this.random());
    this.world.addEnemy(this.factory.createEnemy(entry.enemyId, x, this.difficulty(elapsed)));
  }

  interval(elapsed: number): number {
    const t = clamp(elapsed / this.def.rampSec, 0, 1);
    return lerp(this.def.startInterval, this.def.minInterval, t);
  }

  difficulty(elapsed: number): Difficulty {
    const min = elapsed / 60;
    return { hpMul: 1 + this.def.hpGrowthPerMin * min, speedMul: 1 + this.def.speedGrowthPerMin * min };
  }

  private pick(elapsed: number): SpawnEntry | null {
    const open = this.def.table.filter((e) => e.fromSec <= elapsed);
    const total = open.reduce((s, e) => s + e.weight, 0);
    let roll = this.random() * total;
    for (const e of open) {
      roll -= e.weight;
      if (roll <= 0) return e;
    }
    return open[open.length - 1] ?? null;
  }
}
