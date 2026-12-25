import { lerp } from '../../core/math.js';
import type { SpawnDef, SpawnPhase } from '../../config/types.js';
import type { Difficulty, EntityFactory } from '../entities/EntityFactory.js';
import type { Enemy } from '../entities/Enemy.js';
import type { World } from '../World.js';

/** 시간 구간(SpawnPhase) 표에 따라 적과 엘리트를 만든다. */
export class SpawnSystem {
  private timer = 0;
  private eliteTimer = 0;
  /** 시작 목록(opening)에서 지금까지 내보낸 수 */
  private opened = 0;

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
      const id = this.def.opening[this.opened++] ?? this.pickWeighted(this.openWeights(phase));
      if (id) this.spawn(id, diff);
    }
    if (phase.eliteEverySec > 0 && phase.elites.length > 0) {
      this.eliteTimer = Math.min(this.eliteTimer + dt, phase.eliteEverySec);
      // 엘리트는 구간 상한과 상관없이 나오고, 전체 상한까지 꽉 찼을 때만 자리가 날 때까지 미룬다
      if (this.eliteTimer >= phase.eliteEverySec && this.holders().length < this.def.maxHolders) {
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

  /** 위쪽에 머무는 적(먹구름, 엘리트). */
  private holders(): Enemy[] {
    return this.world.enemies.filter((e) => e.alive && e.def.holds);
  }

  private hasRoom(phase: SpawnPhase): boolean {
    return this.holders().length < Math.min(phase.maxHolders, this.def.maxHolders);
  }

  /** 머무는 적이 꽉 찼으면 그런 적은 뽑기에서 뺀다. */
  private openWeights(phase: SpawnPhase): Record<string, number> {
    const { weights } = phase;
    if (this.hasRoom(phase)) return weights;
    return Object.fromEntries(Object.entries(weights).filter(([id]) => !this.factory.resolveEnemy(id).holds));
  }

  private spawn(id: string, diff: Difficulty): void {
    const def = this.factory.resolveEnemy(id);
    const pad = this.def.edgePadding + def.radius + (def.moveParams.amplitude ?? 0) + (def.moveParams.sway ?? 0);
    const roll = (): number => lerp(pad, this.world.bounds.width - pad, this.random());
    const x = def.holds ? this.apart(roll) : roll();
    this.world.addEnemy(this.factory.createEnemy(id, x, diff, this.world.player));
  }

  /** 이미 머무는 적들과 가장 멀리 떨어진 자리를 고른다. */
  private apart(roll: () => number): number {
    const taken = this.holders().map((e) => e.x);
    const room = (x: number): number => Math.min(...taken.map((t) => Math.abs(t - x)));
    const spots = Array.from({ length: this.def.spreadTries }, roll);
    return spots.reduce((best, x) => (room(x) > room(best) ? x : best));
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
