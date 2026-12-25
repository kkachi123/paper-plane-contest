import { look } from '../../config/look.js';
import type { Enemy } from '../entities/Enemy.js';
import { enemySprite } from './enemySprites.js';
import { oval, stamp, type G } from './sprites.js';

const c = look.colors;

/** 적과 그림자, 엘리트의 빨간 고리, 돌진 경고. */
export class EnemyView {
  constructor(private readonly font: string) {}

  shadows(g: G, enemies: readonly Enemy[]): void {
    const s = look.shadow;
    g.globalAlpha = s.alpha;
    for (const e of enemies) oval(g, e.x + s.x, e.y + s.y, e.radius * s.scale, e.radius * s.scale * 0.8, s.color);
    g.globalAlpha = 1;
  }

  render(g: G, enemies: readonly Enemy[], time: number): void {
    for (const e of enemies) {
      if (e.tier === 'elite') this.ring(g, e, time);
      g.save();
      g.translate(e.x, e.y);
      g.rotate(Math.sin(e.age * 2.4) * 0.1);
      const draw = (flash: boolean, scale = 1, alpha = 1): void => stamp(g, enemySprite(e.def.shape, e.radius, Math.sin(e.age * 20), e.tier, flash ? '#ffffff' : null), 0, 0, scale, alpha);
      const scale = e.isFlashing ? look.hitScale[e.tier] : 1;
      draw(false, scale);
      if (e.isFlashing) draw(true, scale, look.hitFlash[e.tier]);
      g.restore();
    }
    for (const e of enemies) if (e.alert) this.alert(g, e);
  }

  private ring(g: G, e: Enemy, time: number): void {
    const r = e.radius * 1.5 + Math.sin(time * 6) * 2;
    g.beginPath();
    g.arc(e.x, e.y, r, 0, Math.PI * 2);
    g.fillStyle = 'rgba(255,47,69,.16)';
    g.fill();
    g.strokeStyle = c.elite;
    g.lineWidth = 3;
    g.stroke();
  }

  /** 위쪽 표시와 말풍선에 가리지 않게, 돌진해 올 방향인 아래쪽에 띄운다. */
  private alert(g: G, e: Enemy): void {
    const y = e.y + e.radius * 1.5 + look.alert.gap + look.alert.size * 0.75;
    g.font = `${look.alert.size}px ${this.font}`;
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.lineJoin = 'round';
    g.lineWidth = 9;
    g.strokeStyle = '#ffffff';
    g.strokeText('!', e.x, y);
    g.fillStyle = c.elite;
    g.fillText('!', e.x, y);
  }
}
