import type { SquadRuleDef, SquadShapeDef } from '../../config/squads.js';
import type { EventBus } from '../../core/EventBus.js';
import { lerp } from '../../core/math.js';
import type { Enemy } from '../entities/Enemy.js';
import type { RunEvents } from '../RunEvents.js';
import { formationOf } from '../squads/formations.js';
import type { SpawnSystem } from './SpawnSystem.js';

interface Squad {
  size: number;
  slain: number;
  members: readonly Enemy[];
}

/**
 * 빨라진 만큼 만나지 못하고 지나친 적을 모아 떼로 내보낸다. 그래서 1m마다 만나는 적의 수는 빨라져도 비슷하다.
 * 한 떼를 하나도 놓치지 않고 잡으면 알린다.
 */
export class SquadSystem {
  private squads: Squad[] = [];
  /** 아직 내보내지 않은 적의 수 */
  private owed = 0;

  constructor(
    private readonly events: EventBus<RunEvents>,
    private readonly def: SquadRuleDef,
    private readonly spawner: SpawnSystem,
    private readonly width: number,
    private readonly random: () => number = Math.random,
  ) {
    events.on('enemyKilled', ({ enemy }) => this.fell(enemy));
  }

  /** speedUp은 기세로 빨라진 비율(0이면 그대로), fill은 지금 기세(0~1). */
  update(dt: number, speedUp: number, fill: number): void {
    const { size, speedMul, maxAlive } = this.def;
    this.squads = this.squads.filter((s) => s.members.some((e) => e.alive));
    const count = Math.round(lerp(size.min, size.max, fill));
    this.owed = Math.min(count, this.owed + (dt / this.spawner.interval) * speedUp);
    if (this.owed < count || this.alive + count > maxAlive) return;
    this.owed = 0;
    this.send(count, lerp(speedMul.min, speedMul.max, fill));
  }

  /** 떼 하나를 내보낸다. shape를 주지 않으면 비중대로 뽑는다. */
  send(count: number, speedMul: number, shape: SquadShapeDef = this.pick()): void {
    const spots = formationOf(shape.kind)(count, shape.params);
    const reach = Math.max(...spots.map((s) => Math.abs(s.x))) + (shape.drill.moveParams.sway ?? 0);
    const members = this.spawner.squad(spots, shape.drill, speedMul, (radius) => {
      const pad = Math.min(this.width / 2, reach + radius + this.def.edge);
      return lerp(pad, this.width - pad, this.random());
    });
    if (members.length > 0) this.squads.push({ size: members.length, slain: 0, members });
  }

  private get alive(): number {
    return this.squads.reduce((sum, s) => sum + s.members.filter((e) => e.alive).length, 0);
  }

  private fell(enemy: Enemy): void {
    const squad = this.squads.find((s) => s.members.includes(enemy));
    if (squad && ++squad.slain === squad.size) this.events.emit('squadSwept', { x: enemy.x, y: enemy.y, size: squad.size });
  }

  private pick(): SquadShapeDef {
    const { shapes } = this.def;
    let roll = this.random() * shapes.reduce((sum, s) => sum + s.weight, 0);
    return shapes.find((s) => (roll -= s.weight) <= 0) ?? shapes[0];
  }
}
