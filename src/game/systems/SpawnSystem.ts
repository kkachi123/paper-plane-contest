import { lerp } from '../../core/math.js';
import type { SpawnDef, SpawnPhase } from '../../config/types.js';
import type { Difficulty, EntityFactory } from '../entities/EntityFactory.js';
import type { World } from '../World.js';

/** 시간 구간(SpawnPhase) 표에 따라 적과 엘리트를 만든다. */
export class SpawnSystem {
  private timer = 0;
  private eliteTimer = 0;

  constructor(
    private readonly def: SpawnDef,
    private readonly factory: EntityFactory,
    private readonly world: World,
    private readonly random: () => number = Math.random,
  ) {}

  update(dt: number, elapsed: number): void {
    const phase = this.phase(elapsed);
    const diff = this.difficulty(elapsed, phase);
    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer += phase.interval * this.def.intervalScale;
      const id = this.pickWeighted(this.openWeights(phase.weights));
      if (id) this.spawn(id, diff);
    }
    if (phase.eliteEverySec > 0 && phase.elites.length > 0) {
      this.eliteTimer = Math.min(this.eliteTimer + dt, phase.eliteEverySec);
      // 머무는 적이 꽉 차 있으면 자리가 날 때까지 엘리트를 미룬다
      if (this.eliteTimer >= phase.eliteEverySec && this.holderCount() < this.def.maxHolders) {
        this.eliteTimer = 0;
        this.spawn(phase.elites[Math.floor(this.random() * phase.elites.length)], diff);
      }
    }
  }

  phase(elapsed: number): SpawnPhase {
    let current = this.def.phases[0];
    for (const p of this.def.phases) if (p.fromSec <= elapsed) current = p;
    return current;
  }

  difficulty(elapsed: number, phase: SpawnPhase): Difficulty {
    const last = this.def.phases[this.def.phases.length - 1];
    const lateSteps = phase === last ? Math.floor((elapsed - last.fromSec) / this.def.late.everySec) : 0;
    const hpMul = phase.hpMul * this.def.late.hpMul ** lateSteps * this.def.hpScale;
    return { hpMul, speedMul: phase.speedMul };
  }

  /** 위쪽에 머무는 적 수(포탑, 엘리트). */
  private holderCount(): number {
    return this.world.enemies.filter((e) => e.alive && e.def.holds).length;
  }

  /** 머무는 적이 꽉 찼으면 그런 적은 뽑기에서 뺀다. */
  private openWeights(weights: Record<string, number>): Record<string, number> {
    if (this.holderCount() < this.def.maxHolders) return weights;
    return Object.fromEntries(Object.entries(weights).filter(([id]) => !this.factory.resolveEnemy(id).holds));
  }

  private spawn(id: string, diff: Difficulty): void {
    const def = this.factory.resolveEnemy(id);
    const pad = this.def.edgePadding + def.radius + (def.moveParams.amplitude ?? 0) + (def.moveParams.sway ?? 0);
    const x = lerp(pad, this.world.bounds.width - pad, this.random());
    this.world.addEnemy(this.factory.createEnemy(id, x, diff, this.world.player));
  }

  private pickWeighted(weights: Record<string, number>): string | null {
    const entries = Object.entries(weights);
    const total = entries.reduce((s, [, w]) => s + w, 0);
    let roll = this.random() * total;
    for (const [id, w] of entries) {
      roll -= w;
      if (roll <= 0) return id;
    }
    return entries[entries.length - 1]?.[0] ?? null;
  }
}
