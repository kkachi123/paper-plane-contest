import type { MomentumDef, MomentumStageDef } from '../../config/momentum.js';
import type { EventBus } from '../../core/EventBus.js';
import { clamp } from '../../core/math.js';
import type { RunEvents } from '../RunEvents.js';
import type { PaceSource } from './CruiseSystem.js';

/** 기세(0~1)와 단계. 나온 적을 빨리 쓸어버리면 차오르고, 맞거나 머뭇거리면 줄어든다. 단계마다 비행 속도에 배율을 보탠다. */
export class MomentumSystem implements PaceSource {
  value = 0;
  /** 지금 단계. 0이면 아직 오르지 않았다 */
  stage = 0;
  /** 속도에 드러난 배율. 단계의 배율을 부드럽게 따라간다 */
  private felt = 1;

  constructor(
    private readonly events: EventBus<RunEvents>,
    private readonly def: MomentumDef,
  ) {
    const { gain } = def;
    events.on('enemyKilled', ({ enemy }) => this.gain(enemy.tier === 'boss' ? gain.boss : gain.kill * Math.max(0, 1 - enemy.shownFor / def.swiftSec)));
    events.on('squadSwept', () => this.gain(gain.squad));
    events.on('playerHit', () => this.lose());
  }

  get boost(): number {
    return this.felt;
  }

  get wind(): number {
    const { stages, wind } = this.def;
    return (wind * (this.felt - 1)) / (stages[stages.length - 1].boost - 1);
  }

  /** 지금 단계의 정의. 아직 오르지 않았으면 undefined */
  get current(): MomentumStageDef | undefined {
    return this.def.stages[this.stage - 1];
  }

  /** calm이면 보스전처럼 쓸어버릴 적이 없는 때라 줄어들지 않는다. */
  update(dt: number, calm: boolean): void {
    const { fade, easeSec } = this.def;
    if (!calm) this.value = Math.max(0, this.value - fade * dt);
    this.settle();
    const goal = this.current?.boost ?? 1;
    this.felt += (goal - this.felt) * Math.min(1, dt / (goal > this.felt ? easeSec.up : easeSec.down));
  }

  private gain(amount: number): void {
    if (amount <= 0) return;
    this.value = clamp(this.value + amount, 0, 1);
    const { stages } = this.def;
    const reached = stages.filter((s) => this.value >= s.at).length;
    if (reached <= this.stage) return;
    this.stage = reached;
    this.events.emit('momentumRaised', { stage: reached, top: reached === stages.length, color: stages[reached - 1].color });
  }

  private lose(): void {
    const from = this.value;
    const { stage } = this;
    this.value *= 1 - this.def.hitLoss;
    this.settle();
    if (this.stage < stage) this.events.emit('momentumBroken', { from, to: this.value });
  }

  /** 기준보다 hold만큼 더 떨어진 단계를 내린다. */
  private settle(): void {
    const { stages, hold } = this.def;
    while (this.stage > 0 && this.value < stages[this.stage - 1].at - hold) this.stage--;
  }
}
