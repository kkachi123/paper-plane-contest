import type { Bounds, RenderKit } from './Entity.js';
import { Entity } from './Entity.js';

/** 탄의 종류. 명중 효과가 어떤 탄에 반응할지 고를 때 쓴다. */
export type ProjectileTag = 'bullet' | 'fragment' | 'missile' | 'enemy';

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
  shape: string;
  tag: ProjectileTag;
  /** 적이 쏜 탄이면 true(기체만 맞힌다) */
  hostile?: boolean;
  /** 이미 맞힌 것으로 칠 적 id(분열된 탄이 같은 적을 다시 맞히지 않게) */
  ignoreId?: number;
  /** 매 프레임 진행 방향을 바꾸는 함수(유도 미사일) */
  steer?: (p: Projectile, dt: number) => void;
}

export class Projectile extends Entity {
  vx: number;
  vy: number;
  private pierceLeft: number;
  private readonly hitIds = new Set<number>();

  constructor(readonly spec: ProjectileSpec) {
    super(spec.x, spec.y, spec.radius);
    this.vx = spec.vx;
    this.vy = spec.vy;
    this.pierceLeft = spec.pierce;
    if (spec.ignoreId !== undefined) this.hitIds.add(spec.ignoreId);
  }

  get damage(): number {
    return this.spec.damage;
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
    if (this.pierceLeft > 0) this.pierceLeft--;
    else this.alive = false;
  }

  update(dt: number, bounds: Bounds): void {
    this.spec.steer?.(this, dt);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    const m = this.radius * 2;
    const side = m + (bounds.margin?.side ?? 0);
    const top = m + (bounds.margin?.top ?? 0);
    if (this.y < -top || this.y > bounds.height + m || this.x < -side || this.x > bounds.width + side) this.alive = false;
  }

  render(kit: RenderKit): void {
    const angle = Math.atan2(this.vy, this.vx);
    kit.shapes.get(this.spec.shape)(kit.r, this.x, this.y, this.radius, kit.theme, { flash: false, seed: 0, angle });
  }
}
