import type { CruiseDef } from '../../config/types.js';
import type { EventBus } from '../../core/EventBus.js';
import type { PlayerStats } from '../PlayerStats.js';
import type { RunEvents } from '../RunEvents.js';

/** 앞으로 나는 빠르기. 레벨이 오를수록 빨라지고, 스킬을 고른 직후에는 잠깐 질주한다. */
export class CruiseSystem {
  private level = 1;
  private parts = 0;
  private dashLeft = 0;
  /** 돌진: 남은 시간과 배율 */
  private surgeLeft = 0;
  private surgeBoost = 1;

  constructor(
    private readonly events: EventBus<RunEvents>,
    private readonly def: CruiseDef,
    private readonly stats: PlayerStats,
  ) {
    events.on('levelUp', ({ level }) => (this.level = level));
    events.on('planeEvolved', ({ parts }) => (this.parts = parts));
  }

  /** 레벨로 빨라진 배율. 질주와 돌진은 빼고 센다 */
  get pace(): number {
    return 1 + this.def.perLevel * (this.level - 1);
  }

  /** 처음 속도에 곱하는 배율 */
  get power(): number {
    const { dash } = this.def;
    return this.pace * Math.max(1 + (dash.boost - 1) * this.dashing, 1 + (this.surgeBoost - 1) * this.surging);
  }

  /** 아이템으로 돌진하는 중인지 */
  get isSurging(): boolean {
    return this.surgeLeft > 0;
  }

  /** 스치는 바람의 세기(0~1). 부품이 붙을수록 많아지고 질주할 때 가장 세다 */
  get wind(): number {
    const { wind } = this.def;
    return Math.min(1, Math.max(this.parts * wind.perPart, this.dashing * wind.dash, this.surging * wind.dash));
  }

  dash(): void {
    this.dashLeft = this.dashSec;
    this.events.emit('dashed', { sec: this.dashSec });
  }

  /** sec초 동안 boost배로 달린다. 끝날 때 부드럽게 제 속도로 돌아온다. */
  surge(sec: number, boost: number): void {
    this.surgeLeft = sec;
    this.surgeBoost = boost;
    this.events.emit('surged', { sec });
  }

  /** 달리던 것을 바로 잦아들게 한다. */
  settle(): void {
    this.surgeLeft = Math.min(this.surgeLeft, this.def.settleSec);
  }

  update(dt: number): void {
    this.surgeLeft = Math.max(0, this.surgeLeft - dt);
    this.dashLeft = Math.max(0, this.dashLeft - dt);
  }

  private get dashSec(): number {
    return this.def.dash.sec + this.stats.bonusDashSec;
  }

  private get surging(): number {
    return Math.min(1, this.surgeLeft / this.def.settleSec);
  }

  /** 질주의 남은 기세. 처음에 가장 세고 부드럽게 잦아든다 */
  private get dashing(): number {
    const t = this.dashLeft / this.dashSec;
    return t * t * (3 - 2 * t);
  }
}
