import { lerp, type Vec2 } from '../../core/math.js';
import type { EliteDef, EnemyRole, HeatStepDef, SpawnDef, SpawnPhase } from '../../config/types.js';
import type { Difficulty, EnemyExtra, EntityFactory } from '../entities/EntityFactory.js';
import type { Enemy } from '../entities/Enemy.js';
import type { World } from '../World.js';

/** 시간 구간(SpawnPhase) 표로 역할을 고르고, 지금 풍경의 출연표에서 그 역할의 적을 세운다. 체력은 지나온 맵의 수가 정한다. */
export class SpawnSystem {
  private timer = 0;
  private eliteTimer = 0;
  /** 시작 목록(opening)에서 지금까지 내보낸 수 */
  private opened = 0;
  private elapsed = 0;

  constructor(
    private readonly def: SpawnDef,
    private readonly factory: EntityFactory,
    private readonly world: World,
    private readonly elites: Record<EnemyRole, EliteDef>,
    /** 지금 풍경에서 역할을 맡은 적 id */
    private readonly cast: () => Record<EnemyRole, string>,
    /** 지금 바퀴의 거센 정도 */
    private readonly heat: () => HeatStepDef,
    /** 지금까지 지나온 맵의 수 */
    private readonly passed: () => number,
    private readonly random: () => number = Math.random,
  ) {}

  update(dt: number, elapsed: number): void {
    this.elapsed = elapsed;
    const phase = this.phase(elapsed);
    const diff = this.difficulty(phase);
    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer += phase.interval * this.def.intervalScale;
      const role = this.def.opening[this.opened++] ?? this.pickWeighted(this.openWeights(phase));
      if (role) this.spawn(role, diff);
    }
    if (phase.eliteEverySec > 0 && phase.elites.length > 0) {
      this.eliteTimer = Math.min(this.eliteTimer + dt, phase.eliteEverySec);
      // 엘리트는 구간 상한과 상관없이 나오고, 전체 상한까지 꽉 찼을 때만 자리가 날 때까지 미룬다
      if (this.eliteTimer >= phase.eliteEverySec && this.holders().length < this.def.maxHolders) {
        this.eliteTimer = 0;
        const role = phase.elites[Math.floor(this.random() * phase.elites.length)];
        this.spawn(role, diff, this.elites[role]);
      }
    }
  }

  /** 머물지 않는 적 하나를 speedMul배 빠르게 더 보낸다. 빠르게 지나가느라 못 만난 적을 채우는 데 쓴다. */
  rush(speedMul: number): void {
    const role = this.passerby();
    if (role) this.spawn(role, this.hurried(speedMul));
  }

  /** 머물지 않는 적 한 종류로 떼를 세운다. spots는 떼의 앞 가운데에서 잰 자리, centerX는 적의 반경에 맞춰 떼의 가운데를 정한다. */
  squad(spots: readonly Vec2[], drill: EnemyExtra['drill'], speedMul: number, centerX: (radius: number) => number): Enemy[] {
    const role = this.passerby();
    if (!role) return [];
    const id = this.cast()[role];
    const x = centerX(this.factory.resolveEnemy(id).radius);
    return spots.map((s) => {
      const e = this.factory.createEnemy(id, x + s.x, this.hurried(speedMul), this.world.player, { drill });
      e.y += s.y;
      this.world.addEnemy(e);
      return e;
    });
  }

  /** 지금 구간에서 적이 나오는 간격(초) */
  get interval(): number {
    return this.phase(this.elapsed).interval * this.def.intervalScale;
  }

  phase(elapsed: number): SpawnPhase {
    let current = this.def.phases[0];
    for (const p of this.def.phases) if (p.fromSec <= elapsed) current = p;
    return current;
  }

  difficulty(phase: SpawnPhase): Difficulty {
    const { table, beyond } = this.def.hpByMap;
    const last = table.length - 1;
    const map = this.passed();
    const hpMul = table[Math.min(map, last)] * beyond ** Math.max(0, map - last) * this.def.hpScale;
    return { hpMul, speedMul: phase.speedMul * this.def.speedScale, heat: this.heat() };
  }

  /** 머물지 않고 지나가는 적의 역할 하나 */
  private passerby(): EnemyRole | null {
    const cast = this.cast();
    const all = Object.entries(this.phase(this.elapsed).weights) as [EnemyRole, number][];
    return this.pickWeighted(all.filter(([r]) => !this.factory.resolveEnemy(cast[r]).holds));
  }

  private hurried(speedMul: number): Difficulty {
    const diff = this.difficulty(this.phase(this.elapsed));
    return { ...diff, speedMul: diff.speedMul * speedMul };
  }

  /** 위쪽에 머무는 적(쏘는 적, 엘리트). */
  private holders(): Enemy[] {
    return this.world.enemies.filter((e) => e.alive && e.def.holds);
  }

  private hasRoom(phase: SpawnPhase): boolean {
    return this.holders().length < Math.min(phase.maxHolders, this.def.maxHolders);
  }

  /** 머무는 적이 꽉 찼으면 그런 적은 뽑기에서 뺀다. */
  private openWeights(phase: SpawnPhase): [EnemyRole, number][] {
    const all = Object.entries(phase.weights) as [EnemyRole, number][];
    if (this.hasRoom(phase)) return all;
    const cast = this.cast();
    return all.filter(([role]) => !this.factory.resolveEnemy(cast[role]).holds);
  }

  private spawn(role: EnemyRole, diff: Difficulty, elite?: EliteDef): void {
    const id = this.cast()[role];
    const def = this.factory.resolveEnemy(id, elite);
    const pad = this.def.edgePadding + def.radius + (def.moveParams.amplitude ?? 0) + (def.moveParams.sway ?? 0);
    const roll = (): number => lerp(pad, this.world.bounds.width - pad, this.random());
    const x = def.holds ? this.apart(roll) : roll();
    this.world.addEnemy(this.factory.createEnemy(id, x, diff, this.world.player, { elite }));
  }

  /** 이미 머무는 적들과 가장 멀리 떨어진 자리를 고른다. */
  private apart(roll: () => number): number {
    const taken = this.holders().map((e) => e.x);
    const room = (x: number): number => Math.min(...taken.map((t) => Math.abs(t - x)));
    const spots = Array.from({ length: this.def.spreadTries }, roll);
    return spots.reduce((best, x) => (room(x) > room(best) ? x : best));
  }

  private pickWeighted(entries: [EnemyRole, number][]): EnemyRole | null {
    const total = entries.reduce((s, [, w]) => s + w, 0);
    let roll = this.random() * total;
    for (const [role, w] of entries) {
      roll -= w;
      if (roll <= 0) return role;
    }
    return entries[entries.length - 1]?.[0] ?? null;
  }
}
