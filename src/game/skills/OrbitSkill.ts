import { circlesOverlap } from '../../core/math.js';
import type { SkillDef } from '../../config/types.js';
import type { RenderKit } from '../entities/Entity.js';
import { num, str, type ISkill, type SkillContext } from './ISkill.js';

/** 기체 주위를 도는 구체. 닿은 적에게 일정 간격으로 피해를 준다. */
export class OrbitSkill implements ISkill {
  private count = 0;
  private angle = 0;
  private time = 0;
  /** 적 id → 다시 피해를 줄 수 있는 시각 */
  private readonly nextHit = new Map<number, number>();

  constructor(
    readonly def: SkillDef,
    private readonly ctx: SkillContext,
  ) {}

  onLevel(level: number): void {
    this.count = level;
  }

  update(dt: number): void {
    const d = this.def;
    this.time += dt;
    this.angle += num(d, 'angularSpeed') * dt;
    const r = num(d, 'orbRadius');
    for (const orb of this.orbs()) {
      for (const e of this.ctx.world.enemies) {
        if (!e.alive || (this.nextHit.get(e.id) ?? 0) > this.time) continue;
        if (!circlesOverlap(orb.x, orb.y, r, e.x, e.y, e.radius)) continue;
        this.nextHit.set(e.id, this.time + num(d, 'hitCooldown'));
        this.ctx.combat.damageEnemy(e, num(d, 'damage') * this.ctx.stats.damageMul);
      }
    }
    for (const [id, t] of this.nextHit) if (t <= this.time) this.nextHit.delete(id);
  }

  render(kit: RenderKit): void {
    const draw = kit.shapes.get(str(this.def, 'shape'));
    const r = num(this.def, 'orbRadius');
    for (const o of this.orbs()) draw(kit.r, o.x, o.y, r, kit.theme, { flash: false, seed: 0 });
  }

  /** 구체들의 현재 위치. */
  orbs(): { x: number; y: number }[] {
    const p = this.ctx.world.player;
    const dist = num(this.def, 'distance');
    return Array.from({ length: this.count }, (_, i) => {
      const a = this.angle + (i / this.count) * Math.PI * 2;
      return { x: p.x + Math.cos(a) * dist, y: p.y + Math.sin(a) * dist };
    });
  }
}
