import { dust, type FlairDef } from '../../config/flairs.js';
import type { Vec2 } from '../../core/math.js';
import type { FxSystem } from './FxSystem.js';

export const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

/** 능력을 키운 비행기 뒤로 흩날리는 조각. 비행 중에도, 꾸미기 화면에서도 쓴다. */
export class FlairDust {
  private due = 0;

  constructor(private readonly fx: FxSystem) {}

  /** scale은 비행기를 크게 보여 줄 때의 배율 */
  update(dt: number, plane: Vec2, { dust: d }: FlairDef, scale = 1): void {
    if (!d) return;
    this.due += dt * d.perSec;
    while (this.due >= 1) {
      this.due--;
      this.fx.add({
        kind: d.kind, x: plane.x + (Math.random() - 0.5) * dust.spreadX * scale, y: plane.y + dust.behind * scale, vx: (Math.random() - 0.5) * dust.driftX, vy: dust.speed * (0.7 + Math.random() * 0.6),
        size: d.size * scale * (0.6 + Math.random() * 0.8), color: pick(d.colors), sec: dust.sec * (0.7 + Math.random() * 0.6),
      });
    }
  }
}
