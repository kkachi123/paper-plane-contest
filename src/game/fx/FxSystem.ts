import type { EventBus } from '../../core/EventBus.js';
import type { FxDef } from '../../config/types.js';
import type { RunEvents } from '../RunEvents.js';

export type FxKind = 'scrap' | 'spark' | 'ring' | 'flash' | 'coin';

export interface Fx {
  kind: FxKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  max: number;
  spin: number;
}

/** 종류마다 아래로 끌리는 세기(px/s²) */
const gravity: Record<FxKind, number> = { scrap: 90, coin: 620, spark: 0, ring: 0, flash: 0 };

/** 처치·명중 효과. 위치와 수명만 계산하고 그리기는 각 화면이 맡는다. */
export class FxSystem {
  readonly list: Fx[] = [];
  /** 화면 흔들림 세기(0~1) */
  shake = 0;

  constructor(
    events: EventBus<RunEvents>,
    private readonly def: FxDef,
  ) {
    const c = def;
    events.on('enemyKilled', ({ enemy: e }) => {
      this.add('flash', e.x, e.y, 0, 0, e.radius * 2.6, c.spark, 0.18);
      const { scraps, rings, shake } = c.kill[e.tier];
      for (let i = 0; i < rings; i++) this.add('ring', e.x, e.y, 0, 0, e.radius * (2.8 + i * 1.3), c.paper, 0.4 + i * 0.14);
      const reach = 1 + e.radius / 60;
      for (let i = 0; i < scraps; i++) this.burst('scrap', e.x, e.y, (60 + Math.random() * 170) * reach, 4 + Math.random() * 5, i % 3 ? e.def.scrapColor : c.paper, 0.5 + Math.random() * 0.5);
      this.shake = Math.max(this.shake, shake);
    });
    events.on('projectileHit', ({ projectile: p }) => {
      for (let i = 0; i < c.sparks; i++) this.burst('spark', p.x, p.y, 50 + Math.random() * 130, 2.4, c.spark, 0.22);
    });
    events.on('goldGained', ({ amount, x, y }) => {
      for (let i = 0; i < Math.min(c.maxCoins, amount); i++) this.add('coin', x, y, (Math.random() - 0.5) * 130, -90 - Math.random() * 110, 5, c.coin, 0.65);
    });
    events.on('playerHit', () => (this.shake = Math.max(this.shake, c.hitShake)));
  }

  /** 추락하는 비행기에서 피어오르는 연기. */
  smoke(x: number, y: number): void {
    this.burst('spark', x, y, 20 + Math.random() * 40, 5 + Math.random() * 4, this.def.smoke, 0.7);
  }

  update(dt: number): void {
    this.shake = Math.max(0, this.shake - dt * this.def.shakeFade);
    for (const f of this.list) {
      f.life -= dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vx *= 1 - 2.2 * dt;
      f.vy = f.vy * (1 - 2.2 * dt) + gravity[f.kind] * dt;
    }
    let w = 0;
    for (const f of this.list) if (f.life > 0) this.list[w++] = f;
    this.list.length = w;
  }

  private burst(kind: FxKind, x: number, y: number, speed: number, size: number, color: string, life: number): void {
    const a = Math.random() * Math.PI * 2;
    this.add(kind, x, y, Math.cos(a) * speed, Math.sin(a) * speed, size, color, life);
  }

  private add(kind: FxKind, x: number, y: number, vx: number, vy: number, size: number, color: string, life: number): void {
    this.list.push({ kind, x, y, vx, vy, size, color, life, max: life, spin: Math.random() * 14 - 7 });
  }
}
