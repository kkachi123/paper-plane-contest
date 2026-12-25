import type { BossRuleDef } from '../../config/types.js';
import type { EventBus } from '../../core/EventBus.js';
import { clamp } from '../../core/math.js';
import type { Enemy } from '../entities/Enemy.js';
import type { EntityFactory } from '../entities/EntityFactory.js';
import type { RunEvents } from '../RunEvents.js';
import type { World } from '../World.js';
import type { JourneySystem } from './JourneySystem.js';

type Phase = 'cruise' | 'warn' | 'fight';

/** 풍경 끝에서 거리 진행을 멈추고 보스를 세운다. 쓰러뜨리면 다음 풍경으로 길을 연다. */
export class BossSystem {
  /** 앞으로 나아가는 속도 비율. 보스 앞에서 0으로 잦아든다 */
  pace = 1;
  /** 지금까지 쓰러뜨린 보스 id. 쓰러뜨린 순서대로 */
  readonly defeated: string[] = [];
  private phase: Phase = 'cruise';
  private timer = 0;
  private boss: Enemy | null = null;

  constructor(
    private readonly events: EventBus<RunEvents>,
    private readonly world: World,
    private readonly factory: EntityFactory,
    private readonly journey: JourneySystem,
    private readonly def: BossRuleDef,
  ) {
    events.on('enemyKilled', ({ enemy }) => {
      if (enemy === this.boss) this.clear(enemy);
    });
  }

  /** 예고부터 처치까지. 이 동안 다른 적은 새로 나오지 않는다 */
  get active(): boolean {
    return this.phase !== 'cruise';
  }

  get current(): Enemy | null {
    return this.boss;
  }

  update(dt: number, distance: number): void {
    const goal = this.active ? 0 : 1;
    this.pace += clamp(goal - this.pace, -this.def.brake * dt, this.def.brake * dt);
    if (this.phase === 'cruise') {
      if (distance + this.world.bounds.height < this.journey.gate(this.cleared)) return;
      this.phase = 'warn';
      this.timer = 0;
      this.events.emit('bossWarned', { name: this.factory.resolveEnemy(this.bossId).name });
    } else if (this.phase === 'warn' && (this.timer += dt) >= this.def.warnSec) {
      this.phase = 'fight';
      const hpMul = this.def.hpScale * this.def.hpPerLap ** this.journey.laps(this.cleared);
      this.boss = this.factory.createEnemy(this.bossId, this.world.bounds.width / 2, { hpMul, speedMul: 1 }, this.world.player);
      this.world.addEnemy(this.boss);
      this.events.emit('bossArrived', { name: this.boss.def.name });
    }
  }

  /** 지나온 풍경의 수. 다음에 만날 보스의 차례이기도 하다 */
  private get cleared(): number {
    return this.defeated.length;
  }

  private get bossId(): string {
    return this.journey.encounter(this.cleared).boss;
  }

  private clear(boss: Enemy): void {
    this.boss = null;
    this.phase = 'cruise';
    this.defeated.push(boss.def.id);
    this.world.clearHostile();
    this.events.emit('bossDefeated', { name: boss.def.name });
  }
}
