import type { MomentumDef, MomentumStageDef } from '../../config/momentum.js';
import type { EventBus } from '../../core/EventBus.js';
import { clamp } from '../../core/math.js';
import type { RunEvents } from '../RunEvents.js';
import type { PaceSource } from './CruiseSystem.js';

/** 기세(0~1). 나온 적을 빨리 쓸어버리면 차오르고, 맞거나 머뭇거리면 줄어든다. 기세만큼 비행 속도가 매끄럽게 빨라지고, 단계마다 색과 불꽃이 달라진다. */
export class MomentumSystem implements PaceSource {
  value = 0;
  /** 지금 단계. 0이면 아직 오르지 않았다 */
  stage = 0;
  /** 속도에 드러난 배율 */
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
    const { maxBoost, wind } = this.def;
    return (wind * (this.felt - 1)) / (maxBoost - 1);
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
    this.felt += (this.goal - this.felt) * Math.min(1, dt / easeSec);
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
    const from = this.felt;
    this.value *= 1 - this.def.hitLoss;
    this.settle();
    // 숫자가 뚝 떨어지게 바로 맞춘다
    this.felt = Math.min(from, this.goal);
    if (from - this.felt > this.def.noticeLoss) this.events.emit('momentumBroken', {});
  }

  /** 기세만큼의 속도 배율 */
  private get goal(): number {
    return 1 + (this.def.maxBoost - 1) * this.value;
  }

  /** 기준보다 hold만큼 더 떨어진 단계를 내린다. */
  private settle(): void {
    const { stages, hold } = this.def;
    while (this.stage > 0 && this.value < stages[this.stage - 1].at - hold) this.stage--;
  }
}
