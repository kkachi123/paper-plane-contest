import type { ItemDef } from '../../config/items.js';
import { Registry } from '../../core/Registry.js';
import type { Vec2 } from '../../core/math.js';
import type { AbilityContext } from '../abilities/IAbility.js';
import type { SpawnSystem } from '../systems/SpawnSystem.js';

/** 아이템이 손댈 수 있는 것들. 능력이 쓰는 것에 적을 부르는 일을 더했다. */
export interface ItemContext extends AbilityContext {
  spawner: SpawnSystem;
}

/** 아이템 하나의 동작. 판이 시작될 때 만들어 두고, 잡을 때마다 start부터 다시 쓴다. */
export interface IItemEffect {
  start(): void;
  /** 효과가 이어지는 동안 매 프레임 */
  update?(dt: number): void;
  /** 시간이 다 됐거나, 다 썼거나, 보스가 막아섰을 때 */
  end?(): void;
  /** 시간이 남았어도 다 썼으면 true */
  readonly spent?: boolean;
  /** 지금은 쓸모가 없으면 false. 그동안은 나오지 않는다 */
  readonly useful?: boolean;
  /** 옆에서 같이 나는 비행기들의 자리 */
  readonly wingmen?: readonly Vec2[];
}

export type ItemFactory = (def: ItemDef, ctx: ItemContext) => IItemEffect;

export class ItemRegistry extends Registry<ItemFactory> {
  constructor() {
    super('item kind');
  }
}

export const num = (def: ItemDef, key: string): number => {
  const v = def.params[key];
  if (v === undefined) throw new Error(`Item '${def.id}': missing param '${key}'`);
  return v;
};
