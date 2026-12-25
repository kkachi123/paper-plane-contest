import { param, type IMovePattern, type Movable, type MoveContext } from './IMovePattern.js';

/** 비스듬히 내려오다 화면 좌우 끝에서 튕긴다. */
export class Bounce implements IMovePattern {
  private side = 0;
  private readonly sideSpeed: number;

  constructor(params: Record<string, number>) {
    this.sideSpeed = param(params, 'sideSpeed');
  }

  update(m: Movable, dt: number, { width }: MoveContext): void {
    // 처음에는 화면이 넓게 남은 쪽으로 간다
    this.side ||= m.x < width / 2 ? 1 : -1;
    m.y += m.speed * dt;
    m.x += this.side * this.sideSpeed * dt;
    if (m.x < m.radius) this.side = 1;
    else if (m.x > width - m.radius) this.side = -1;
  }
}
