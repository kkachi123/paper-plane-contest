import type { Renderer } from '../../core/Renderer.js';
import type { ThemeDef } from '../../config/types.js';
import type { ShapeRegistry } from '../shapes/ShapeRegistry.js';

/** 엔티티를 그릴 때 필요한 도구 묶음. */
export interface RenderKit {
  r: Renderer;
  shapes: ShapeRegistry;
  theme: ThemeDef;
}

/** 월드 경계. 화면 밖으로 나간 엔티티를 정리할 때 쓴다. */
export interface Bounds {
  width: number;
  height: number;
  /** 탄이 경계 밖으로 더 날아갈 수 있는 거리. 화면에 판 바깥까지 보일 때 쓴다 */
  margin?: { top: number; side: number };
}

/** 위치와 충돌 반경을 가진 모든 게임 오브젝트의 공통 부모. */
export abstract class Entity {
  alive = true;

  constructor(
    public x: number,
    public y: number,
    public radius: number,
  ) {}

  abstract update(dt: number, bounds: Bounds): void;
  abstract render(kit: RenderKit): void;
}

/** 피해를 받을 수 있는 대상. */
export interface IDamageable {
  readonly hp: number;
  /** 피해를 받았으면 true(무적 등으로 무시하면 false). */
  takeDamage(amount: number): boolean;
}
