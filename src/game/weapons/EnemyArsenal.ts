import type { Vec2 } from '../../core/math.js';
import type { EnemyGun, Fire } from './EnemyGun.js';

/** 적이 가진 공격 묶음. 하나면 그대로 쓰고, 여러 개면 switchSec마다 다음 공격으로 넘어간다. */
export class EnemyArsenal {
  private index = 0;
  private held = 0;

  constructor(
    private readonly guns: readonly EnemyGun[],
    private readonly switchSec: number,
  ) {}

  get gathering(): number {
    return this.guns[this.index].gathering;
  }

  update(dt: number, from: Vec2, target: Vec2, fire: Fire): void {
    this.held += dt;
    if (this.guns.length > 1 && this.held >= this.switchSec) {
      this.held = 0;
      this.index = (this.index + 1) % this.guns.length;
    }
    this.guns[this.index].update(dt, from, target, fire);
  }
}
