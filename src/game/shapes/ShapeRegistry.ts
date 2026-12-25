import { Registry } from '../../core/Registry.js';
import type { Renderer } from '../../core/Renderer.js';
import type { ThemeDef } from '../../config/types.js';

export interface ShapeState {
  /** 맞아서 번쩍이는 중인지 */
  flash: boolean;
  /** 같은 종류라도 모양을 조금씩 다르게 만드는 고정값 */
  seed: number;
  /** 진행 방향(라디안). 방향이 있는 모양만 쓴다 */
  angle?: number;
}

/** 모양 하나를 그리는 함수. config의 shape id로 찾아 쓴다. */
export type ShapeDrawer = (r: Renderer, x: number, y: number, size: number, theme: ThemeDef, state: ShapeState) => void;

export class ShapeRegistry extends Registry<ShapeDrawer> {
  constructor() {
    super('shape');
  }
}
