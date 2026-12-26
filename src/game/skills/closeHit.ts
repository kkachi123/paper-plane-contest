import { clamp, lerp, type Vec2 } from '../../core/math.js';
import type { BehaviorDef } from '../../config/types.js';
import type { ProjectileSpec } from '../entities/Projectile.js';
import { num, type SkillContext } from './ISkill.js';

/** 비행기와 at이 가까울수록 커지는 피해 배율. 규칙은 params의 near…에 적는다. */
export const closeness = (def: BehaviorDef, { world: { player } }: SkillContext, at: Vec2): number => {
  const full = num(def, 'nearFull');
  const far = clamp((Math.hypot(at.x - player.x, at.y - player.y) - full) / (num(def, 'nearFar') - full), 0, 1);
  return lerp(num(def, 'nearGain'), num(def, 'nearLoss'), far);
};

/** 가까운 적일수록 아프게 때리는 탄의 타격. */
export const closeHit = (def: BehaviorDef, ctx: SkillContext): ProjectileSpec['strike'] => (enemy, p) => ctx.combat.damageEnemy(enemy, p.damage * closeness(def, ctx, enemy));
