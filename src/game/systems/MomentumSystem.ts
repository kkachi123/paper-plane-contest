import type { MomentumDef } from '../../config/momentum.js';
import type { EventBus } from '../../core/EventBus.js';
import { clamp } from '../../core/math.js';
import type { RunEvents } from '../RunEvents.js';
import type { PaceSource } from './CruiseSystem.js';

/** 기세(0~1). 나온 적을 빨리 쓸어버리면 차오르고, 맞거나 머뭇거리면 줄어든다. 비행 속도에 배율을 보탠다. */
export class MomentumSystem implements PaceSource {
  value = 0;
  /** 속도에 드러난 기세. value를 부드럽게 따라간다 */
  private felt = 0;
  private armed = true;

  constructor(
    private readonly events: EventBus<RunEvents>,
    private readonly def: MomentumDef,
  ) {
    const { gain } = def;
    events.on('enemyKilled', ({ enemy }) => this.gain(enemy.tier === 'boss' ? gain.boss : gain.kill * Math.max(0, 1 - enemy.shownFor / def.swiftSec)));
    events.on('squadSwept', () => this.gain(gain.squad));
    events.on('playerHit', () => (this.value *= 1 - def.hitLoss));
  }

  get boost(): number {
    return 1 + (this.def.boost - 1) * this.felt;
  }

  get wind(): number {
    return this.def.wind * this.felt;
  }

  /** calm이면 보스전처럼 쓸어버릴 적이 없는 때라 줄어들지 않는다. */
  update(dt: number, calm: boolean): void {
    const { def } = this;
    if (!calm) this.value = Math.max(0, this.value - def.fade * dt);
    if (this.value < def.rearm) this.armed = true;
    this.felt += (this.value - this.felt) * Math.min(1, dt / def.easeSec);
  }

  private gain(amount: number): void {
    if (amount <= 0) return;
    this.value = clamp(this.value + amount, 0, 1);
    if (this.value < 1 || !this.armed) return;
    this.armed = false;
    this.events.emit('momentumFilled', {});
  }
}
