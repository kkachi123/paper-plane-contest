import { circlesOverlap, type Vec2 } from '../../core/math.js';
import type { CombatService } from '../systems/CombatService.js';
import type { World } from '../World.js';

/** 들이받기: 몸에 닿은 적을 한 번 달릴 때 한 번씩만 때린다. */
export class Rammer {
  private readonly hit = new Set<number>();

  constructor(
    private readonly world: World,
    private readonly combat: CombatService,
  ) {}

  /** 새로 달리기 시작한다. 앞서 받은 적도 다시 받을 수 있다. */
  start(): void {
    this.hit.clear();
  }

  strike({ x, y }: Vec2, reach: number, damage: number): void {
    for (const e of this.world.enemies) {
      if (!e.alive || !e.inPlay || this.hit.has(e.id) || !circlesOverlap(x, y, reach, e.x, e.y, e.radius)) continue;
      this.hit.add(e.id);
      this.combat.damageEnemy(e, damage);
    }
  }
}
