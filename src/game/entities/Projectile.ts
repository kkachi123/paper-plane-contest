import type { Bounds, RenderKit } from './Entity.js';
import { Entity } from './Entity.js';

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
}

export class Projectile extends Entity {
  private pierceLeft: number;
  private readonly hitIds = new Set<number>();

  constructor(private readonly spec: ProjectileSpec) {
    super(spec.x, spec.y, spec.radius);
    this.pierceLeft = spec.pierce;
  }

  get damage(): number {
    return this.spec.damage;
  }

  hasHit(id: number): boolean {
    return this.hitIds.has(id);
  }

  /** 적에게 맞았을 때 호출. 관통 횟수가 남지 않았으면 사라진다. */
  onHit(id: number): void {
    this.hitIds.add(id);
    if (this.pierceLeft > 0) this.pierceLeft--;
    else this.alive = false;
  }

  update(dt: number, bounds: Bounds): void {
    this.x += this.spec.vx * dt;
    this.y += this.spec.vy * dt;
    const m = this.radius * 2;
    if (this.y < -m || this.y > bounds.height + m || this.x < -m || this.x > bounds.width + m) this.alive = false;
  }

  render(kit: RenderKit): void {
    kit.shapes.get(this.spec.shape)(kit.r, this.x, this.y, this.radius, kit.theme, { flash: false, seed: 0 });
  }
}
