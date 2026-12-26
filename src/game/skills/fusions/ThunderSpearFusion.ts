import type { Enemy } from '../../entities/Enemy.js';
import type { Projectile } from '../../entities/Projectile.js';
import { num } from '../ISkill.js';
import { nearby } from '../targeting.js';
import { HitFusion } from './HitFusion.js';

/** 번개 창: 맞은 적에서 가까운 적들로 번개가 옮겨 간다. */
export class ThunderSpearFusion extends HitFusion {
  protected burst(projectile: Projectile, enemy: Enemy): void {
    const { def: d, ctx: { world, events, combat } } = this;
    const struck = nearby(world, enemy, num(d, 'jumps'), num(d, 'reach'), enemy);
    // 혼자 있는 적(보스)에게는 번개가 제자리에 한 번 더 떨어진다
    const path = struck.length > 0 ? [enemy, ...struck] : [{ x: enemy.x, y: enemy.y - 60 }, enemy];
    events.emit('zapped', { path: path.map(({ x, y }) => ({ x, y })) });
    for (const e of struck.length > 0 ? struck : [enemy]) combat.damageEnemy(e, projectile.damage * num(d, 'damageRatio'));
  }
}
