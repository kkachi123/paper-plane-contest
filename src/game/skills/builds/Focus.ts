import type { BehaviorDef } from '../../../config/types.js';
import type { Enemy } from '../../entities/Enemy.js';
import type { Projectile } from '../../entities/Projectile.js';
import { num, str, type ISkill, type SkillContext } from '../ISkill.js';
import { reshape } from '../reshape.js';

/** 집중 사격: 기본 탄으로 같은 적을 이어서 맞힐수록 더 아프다. 단계가 오르면 쌓이는 한도가 는다. keepSec 동안 맞히지 못하면 처음부터 다시 쌓는다. */
export class Focus implements ISkill {
  private level = 0;
  private time = 0;
  /** 다음 조준 표시를 띄울 수 있는 시각 */
  private nextMark = 0;
  private readonly aims = new WeakMap<Enemy, { hits: number; at: number }>();

  constructor(
    readonly def: BehaviorDef,
    private readonly ctx: SkillContext,
  ) {}

  onLevel(level: number): void {
    if (this.level === 0) {
      this.ctx.world.player.weapon.addModifier(reshape(str(this.def, 'shotShape')));
      this.ctx.events.on('projectileHit', ({ projectile, enemy }) => {
        if (projectile.spec.tag === 'bullet') this.press(projectile, enemy);
      });
    }
    this.level = level;
  }

  update(dt: number): void {
    this.time += dt;
  }

  private press(p: Projectile, enemy: Enemy): void {
    const { def: d, time } = this;
    const last = this.aims.get(enemy);
    const hits = last && time - last.at < num(d, 'keepSec') ? last.hits : 0;
    this.aims.set(enemy, { hits: hits + 1, at: time });
    const top = num(d, 'top') + num(d, 'topPerLevel') * (this.level - 1);
    const extra = Math.min(top, hits * num(d, 'perHit'));
    if (extra <= 0) return;
    if (time >= this.nextMark) {
      this.nextMark = time + num(d, 'markSec');
      this.ctx.events.emit('focused', { enemy, ratio: extra / top });
    }
    this.ctx.combat.damageEnemy(enemy, p.damage * extra);
  }
}
