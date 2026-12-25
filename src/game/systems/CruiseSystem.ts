import type { CruiseDef } from '../../config/types.js';
import type { EventBus } from '../../core/EventBus.js';
import type { PlayerStats } from '../PlayerStats.js';
import type { RunEvents } from '../RunEvents.js';

/** 앞으로 나는 빠르기. 레벨이 오를수록 빨라지고, 스킬을 고른 직후에는 잠깐 질주한다. */
export class CruiseSystem {
  private level = 1;
  private parts = 0;
  private dashLeft = 0;

  constructor(
    private readonly events: EventBus<RunEvents>,
    private readonly def: CruiseDef,
    private readonly stats: PlayerStats,
  ) {
    events.on('levelUp', ({ level }) => (this.level = level));
    events.on('planeEvolved', ({ parts }) => (this.parts = parts));
  }

  /** 처음 속도에 곱하는 배율 */
  get power(): number {
    const { perLevel, maxMul, dash } = this.def;
    return Math.min(maxMul, 1 + perLevel * (this.level - 1)) * (1 + (dash.boost - 1) * this.dashing);
  }

  /** 스치는 바람의 세기(0~1). 부품이 붙을수록 많아지고 질주할 때 가장 세다 */
  get wind(): number {
    const { wind } = this.def;
    return Math.min(1, Math.max(this.parts * wind.perPart, this.dashing * wind.dash));
  }

  dash(): void {
    this.dashLeft = this.dashSec;
    this.events.emit('dashed', { sec: this.dashSec });
  }

  update(dt: number): void {
    this.dashLeft = Math.max(0, this.dashLeft - dt);
  }

  private get dashSec(): number {
    return this.def.dash.sec + this.stats.bonusDashSec;
  }

  /** 질주의 남은 기세. 처음에 가장 세고 부드럽게 잦아든다 */
  private get dashing(): number {
    const t = this.dashLeft / this.dashSec;
    return t * t * (3 - 2 * t);
  }
}
