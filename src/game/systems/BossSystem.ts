import type { BossRuleDef } from '../../config/types.js';
import type { EventBus } from '../../core/EventBus.js';
import { clamp } from '../../core/math.js';
import type { Enemy } from '../entities/Enemy.js';
import type { EntityFactory } from '../entities/EntityFactory.js';
import type { RunEvents } from '../RunEvents.js';
import type { World } from '../World.js';
import type { JourneySystem } from './JourneySystem.js';
import type { HeatRules } from './HeatRules.js';

type Phase = 'cruise' | 'warn' | 'fight';

/** 풍경 끝에서 거리 진행을 멈추고 보스를 세운다. 나온 보스를 모두 쓰러뜨리면 다음 풍경으로 길을 연다. */
export class BossSystem {
  /** 앞으로 나아가는 속도 비율. 보스 앞에서 0으로 잦아든다 */
  pace = 1;
  /** 지금까지 쓰러뜨린 보스 id. 쓰러뜨린 순서대로 */
  readonly defeated: string[] = [];
  private phase: Phase = 'cruise';
  private timer = 0;
  /** 지금 막아선 보스. 둘이면 이 맵의 보스가 앞이다 */
  private bosses: Enemy[] = [];
  /** 지나온 풍경의 수. 다음에 만날 보스의 차례이기도 하다 */
  private cleared = 0;

  constructor(
    private readonly events: EventBus<RunEvents>,
    private readonly world: World,
    private readonly factory: EntityFactory,
    private readonly journey: JourneySystem,
    private readonly rules: HeatRules,
    private readonly def: BossRuleDef,
  ) {
    events.on('enemyKilled', ({ enemy }) => {
      if (this.bosses.includes(enemy)) this.fell(enemy);
    });
  }

  /** 예고부터 처치까지. 이 동안 다른 적은 새로 나오지 않는다 */
  get active(): boolean {
    return this.phase !== 'cruise';
  }

  /** 아직 버티고 있는 보스들 */
  get current(): readonly Enemy[] {
    return this.bosses;
  }

  /** 보스가 나올 자리까지 남은 거리(px). 이미 막아섰으면 0 */
  room(distance: number): number {
    return this.active ? 0 : Math.max(0, this.journey.gate(this.cleared) - this.world.bounds.height - distance);
  }

  update(dt: number, distance: number): void {
    const goal = this.active ? 0 : 1;
    this.pace += clamp(goal - this.pace, -this.def.brake * dt, this.def.brake * dt);
    if (this.phase === 'cruise') {
      if (this.room(distance) > 0) return;
      this.phase = 'warn';
      this.timer = 0;
      this.events.emit('bossWarned', {});
    } else if (this.phase === 'warn' && (this.timer += dt) >= this.def.warnSec) {
      this.phase = 'fight';
      this.arrive();
    }
  }

  /** 이 맵의 보스를 세운다. 세기 규칙이 여럿을 부르면 바로 앞 맵들의 보스가 함께 나온다. */
  private arrive(): void {
    const heat = this.rules.at(this.cleared, this.journey.encounter(this.cleared).again);
    const { width } = this.world.bounds;
    const count = Math.min(heat.bosses, this.cleared + 1);
    this.bosses = Array.from({ length: count }, (_, i) => {
      const section = this.cleared - i;
      const id = this.journey.encounter(section).boss;
      // 앞 맵의 보스는 앞서 만났을 때의 체력으로 다시 나온다
      const { ladder, beyond, hpScale } = this.def;
      const listed = section < ladder.length;
      const rank = ladder[listed ? section : section % beyond.every];
      const hpMul = hpScale * (listed ? 1 : beyond.hpMul ** Math.floor(section / beyond.every));
      const spot = count > 1 ? this.def.together[i % this.def.together.length] : null;
      return this.factory.createEnemy(id, width * (spot?.x ?? 0.5), { hpMul, speedMul: 1, heat }, this.world.player, { rank, spot });
    });
    for (const b of this.bosses) this.world.addEnemy(b);
    this.events.emit('bossArrived', {});
  }

  private fell(boss: Enemy): void {
    this.bosses = this.bosses.filter((b) => b !== boss);
    this.defeated.push(boss.def.id);
    if (this.bosses.length > 0) return;
    this.phase = 'cruise';
    this.cleared++;
    this.world.clearHostile();
    this.events.emit('bossDefeated', {});
  }
}
