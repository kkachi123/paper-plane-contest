import { param, type Movable, type MoveContext } from './IMovePattern.js';
import { Hold } from './Hold.js';

type Phase = 'hold' | 'windup' | 'charge' | 'return';

/**
 * Hold처럼 위쪽에서 버티다가 주기적으로 예고(windup) 후 돌진하고,
 * 다시 제자리로 돌아온다. 방향은 예고를 시작할 때 정해져, 알린 자리로만 지나간다.
 */
export class HoldCharge extends Hold {
  private phase: Phase = 'hold';
  private timer = 0;
  private aim = { x: 0, y: 0 };
  private readonly every: () => number;
  private readonly windupSec: number;
  private readonly chargeSpeed: number;
  private readonly returnSpeed: number;
  private readonly bottomMargin: number;

  /** chargeEverySec는 조절 패널에서 바뀔 수 있어 매번 읽는다. */
  constructor(private readonly params: Record<string, number>) {
    super(params);
    this.every = () => param(this.params, 'chargeEverySec');
    this.windupSec = param(params, 'windupSec');
    this.chargeSpeed = param(params, 'chargeSpeed');
    this.returnSpeed = param(params, 'returnSpeed');
    this.bottomMargin = param(params, 'bottomMargin');
  }

  override update(m: Movable, dt: number, ctx: MoveContext): void {
    if (this.phase === 'hold') {
      super.update(m, dt, ctx);
      if (m.y < this.stopY) return;
      this.timer += dt;
      if (this.timer >= this.every()) {
        this.phase = 'windup';
        this.timer = 0;
        this.aim = { x: ctx.target.x, y: Math.min(ctx.target.y, ctx.height - this.bottomMargin) };
        m.warning = { to: this.aim, time: 0, sec: this.windupSec };
      }
      return;
    }
    if (this.phase === 'windup') {
      this.timer += dt;
      if (this.timer < this.windupSec) {
        m.warning = { to: this.aim, time: this.timer, sec: this.windupSec };
        return;
      }
      this.phase = 'charge';
      m.warning = null;
      return;
    }
    const dest = this.phase === 'charge' ? this.aim : { x: this.swayX(), y: this.stopY };
    const speed = this.phase === 'charge' ? this.chargeSpeed : this.returnSpeed;
    const dx = dest.x - m.x;
    const dy = dest.y - m.y;
    const dist = Math.hypot(dx, dy);
    const step = speed * dt;
    if (dist <= step) {
      m.x = dest.x;
      m.y = dest.y;
      this.phase = this.phase === 'charge' ? 'return' : 'hold';
      this.timer = 0;
      return;
    }
    m.x += (dx / dist) * step;
    m.y += (dy / dist) * step;
  }
}
