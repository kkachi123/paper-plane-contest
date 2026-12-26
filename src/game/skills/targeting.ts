import type { Vec2 } from '../../core/math.js';
import type { Enemy } from '../entities/Enemy.js';
import type { Projectile } from '../entities/Projectile.js';
import type { World } from '../World.js';

const far = (a: Vec2, b: Vec2): number => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

/** 싸울 수 있는 적 중 at에서 가장 가까운 하나. */
export const nearest = (world: World, at: Vec2): Enemy | null => {
  let best: Enemy | null = null;
  for (const e of world.enemies) if (e.alive && e.inPlay && (!best || far(e, at) < far(best, at))) best = e;
  return best;
};

/** at에서 reach 안의 적을 가까운 순서로 count명까지. except는 뺄 적. */
export const nearby = (world: World, at: Vec2, count: number, reach = Infinity, except?: Enemy): Enemy[] =>
  world.enemies.filter((e) => e.alive && e.inPlay && e !== except && far(e, at) < reach ** 2).sort((a, b) => far(a, at) - far(b, at)).slice(0, count);

/** 싸울 수 있는 적 중 아무나 count명. 모자라면 같은 적이 또 나온다. */
export const anyOf = (world: World, count: number): Enemy[] => {
  const all = world.enemies.filter((e) => e.alive && e.inPlay);
  const from = Math.floor(Math.random() * all.length);
  return all.length === 0 ? [] : Array.from({ length: count }, (_, i) => all[(from + i) % all.length]);
};

/** reach 안에 적이 많이 모인 곳부터, 서로 겹치지 않게 count곳. 모자라면 같은 곳이 또 나온다. */
export const crowded = (world: World, reach: number, count: number): Enemy[] => {
  const all = world.enemies.filter((e) => e.alive && e.inPlay);
  const near = (at: Enemy): number => all.reduce((n, e) => (far(e, at) < reach ** 2 ? n + 1 : n), 0);
  const ranked = all.map((e) => ({ e, n: near(e) })).sort((a, b) => b.n - a.n);
  const picks: Enemy[] = [];
  for (const { e } of ranked) if (picks.length < count && picks.every((p) => far(p, e) > reach ** 2)) picks.push(e);
  return picks.length === 0 ? [] : Array.from({ length: count }, (_, i) => picks[i % picks.length]);
};

/** 진행 방향을 가장 가까운 적 쪽으로 1초에 turnRate(라디안)까지 돌린다. */
export const seek = (world: World, m: Projectile, turnRate: number, dt: number): void => {
  const target = nearest(world, m);
  if (!target) return;
  const speed = Math.hypot(m.vx, m.vy);
  const cur = Math.atan2(m.vy, m.vx);
  const off = Math.atan2(target.y - m.y, target.x - m.x) - cur;
  const turn = Math.atan2(Math.sin(off), Math.cos(off));
  const a = cur + Math.max(-turnRate * dt, Math.min(turnRate * dt, turn));
  m.vx = Math.cos(a) * speed;
  m.vy = Math.sin(a) * speed;
};
