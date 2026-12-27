import { clamp } from '../math.js';

export interface ScrollerDef {
  /** 손을 뗀 뒤 미끄러지다 멈추는 빠르기 */
  friction: number;
}

/** 위아래로 밀어 보는 목록의 자리. 손가락을 따라 움직이고, 놓으면 미끄러지다 멈춘다. */
export class Scroller {
  /** 위로 올라간 거리(px) */
  offset = 0;
  private speed = 0;

  constructor(private readonly def: ScrollerDef) {}

  reset(): void {
    this.offset = this.speed = 0;
  }

  /** dy는 이번 프레임에 손가락이 움직인 거리, most는 끝까지 올렸을 때의 자리 */
  update(dt: number, dy: number, touching: boolean, most: number): void {
    if (touching || dy !== 0) {
      this.offset -= dy;
      if (dt > 0) this.speed += (-dy / dt - this.speed) * 0.4;
    } else {
      this.offset += this.speed * dt;
      this.speed *= Math.exp(-this.def.friction * dt);
    }
    this.offset = clamp(this.offset, 0, Math.max(0, most));
  }
}
