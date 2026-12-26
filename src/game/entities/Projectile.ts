import type { Enemy } from './Enemy.js';
import type { Vec2 } from '../../core/math.js';
import type { Bounds } from './Entity.js';
import { Entity } from './Entity.js';

/** 탄의 종류. 명중 효과가 어떤 탄에 반응할지 고를 때 쓴다. */
export type ProjectileTag = 'bullet' | 'fragment' | 'missile' | 'tool' | 'bomb' | 'enemy';

/** 발사 직전의 탄 정보. 탄 변형(IProjectileModifier)이 이 목록을 바꾼다. */
export interface ProjectileSpec {
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  radius: number;
  /** 추가로 관통할 수 있는 적 수 */
  pierce: number;
  /** 내 탄의 그림을 키우는 배율. 없으면 제 크기 */
  scale?: number;
  /** 탄 모양 id(config/shots.ts) */
  shape: string;
  tag: ProjectileTag;
  /** 적이 쏜 탄이면 true(기체만 맞힌다) */
  hostile?: boolean;
  /** 쏜 적의 이름(플레이 기록의 탈락 원인) */
  owner?: string;
  /** 이미 맞힌 것으로 칠 적 id(분열된 탄이 같은 적을 다시 맞히지 않게) */
  ignoreId?: number;
  /** 매 프레임 진행 방향을 바꾸는 함수(유도 미사일) */
  steer?: (p: Projectile, dt: number) => void;
  /** 스스로 부딪히지 않는다. 구름이나 큰 칼처럼 모습만 날아가고 피해는 스킬이 직접 준다 */
  hollow?: boolean;
  /** 맞은 적에게 피해를 주는 방법을 스킬이 정한다. 없으면 damage만큼 깎는다 */
  strike?: (enemy: Enemy, p: Projectile) => void;
  /** 적을 하나 뚫을 때마다 피해에 곱하는 값. 없으면 약해지지 않는다 */
  fade?: number;
  /** 이만큼(초) 지나면 사라진다 */
  lastSec?: number;
  /** 그림이 미치는 길이(px): 비가 닿는 곳, 칼의 길이 */
  reach?: number;
}

/** 휘는 탄이 지나온 자리를 남기는 간격(px)과 개수 */
const TRAIL = { step: 8, count: 22 };

/** 날아가는 탄. 사라진 탄은 World가 거두어 launch로 다시 쏜다. */
export class Projectile extends Entity {
  /** 쏜 뒤 날아온 거리(px) */
  travelled = 0;
  /** 쏜 뒤 지난 시간(초) */
  age = 0;
  /** 피해에 곱하는 값. 튕기거나 멀어지면 줄어든다 */
  power = 1;
  /** 다른 적에게 튕긴 횟수 */
  bounced = 0;
  /** 휘는 내 탄이 지나온 자리(가까운 것부터). 곧게 나는 탄은 비어 있다 */
  readonly trail: Vec2[] = [];
  vx = 0;
  vy = 0;
  spec!: ProjectileSpec;
  private pierceLeft = 0;
  /** 맞힌 횟수 */
  private hits = 0;
  private readonly hitIds = new Set<number>();

  constructor() {
    super(0, 0, 0);
  }

  /** 새 탄으로 쏜다. 다시 쓰는 탄에 지난 값이 남지 않게 모두 채운다. */
  launch(spec: ProjectileSpec): this {
    this.spec = spec;
    this.alive = true;
    this.x = spec.x;
    this.y = spec.y;
    this.radius = spec.radius;
    this.travelled = this.age = this.bounced = 0;
    this.power = 1;
    this.trail.length = 0;
    this.hitIds.clear();
    this.vx = spec.vx;
    this.vy = spec.vy;
    this.pierceLeft = spec.pierce;
    this.hits = 0;
    if (spec.ignoreId !== undefined) this.hitIds.add(spec.ignoreId);
    return this;
  }

  get damage(): number {
    return this.spec.damage * this.power;
  }

  /** 수명 중 지난 비율(0~1). 수명이 없으면 0 */
  get spent(): number {
    return this.spec.lastSec ? Math.min(1, this.age / this.spec.lastSec) : 0;
  }

  get hostile(): boolean {
    return this.spec.hostile === true;
  }

  hasHit(id: number): boolean {
    return this.hitIds.has(id);
  }

  /** 맞았을 때 호출. 관통 횟수가 남지 않았으면 사라진다. */
  onHit(id: number): void {
    this.hitIds.add(id);
    if (this.hits++ > 0) this.power *= this.spec.fade ?? 1;
    if (this.pierceLeft > 0) this.pierceLeft--;
    else this.alive = false;
  }

  /** 이미 맞힌 적도 다시 맞힐 수 있게 한다. */
  rearm(): void {
    this.hitIds.clear();
  }

  /** 다 쓴 탄을 새 방향으로 다시 날린다. 이미 맞힌 적은 다시 맞히지 않는다. */
  bounce(vx: number, vy: number, keep: number): void {
    this.alive = true;
    this.vx = vx;
    this.vy = vy;
    this.power *= keep;
    this.bounced++;
    this.travelled = 0;
  }

  update(dt: number, bounds: Bounds): void {
    this.age += dt;
    if (this.spec.steer) {
      this.spec.steer(this, dt);
      if (!this.hostile) this.mark();
    }
    this.travelled += Math.hypot(this.vx, this.vy) * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.spec.lastSec !== undefined && this.age >= this.spec.lastSec) this.alive = false;
    const m = this.radius * 2;
    if (this.y < -m || this.y > bounds.height + m || this.x < -m || this.x > bounds.width + m) this.alive = false;
  }

  private mark(): void {
    const [last] = this.trail;
    if (last && Math.hypot(last.x - this.x, last.y - this.y) < TRAIL.step) return;
    this.trail.unshift({ x: this.x, y: this.y });
    this.trail.length = Math.min(this.trail.length, TRAIL.count);
  }
}
