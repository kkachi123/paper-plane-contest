import type { CollectRuleDef } from '../../config/dex.js';
import { Registry } from '../../core/Registry.js';

/** 도감에 언제 등록되는지 정하는 규칙. 센 수만 보고 판단하며 아무것도 기억하지 않는다. */
export interface ICollectRule {
  /** 이만큼 만나면 반드시 등록된다. 화면에 진행도로 보여 준다 */
  readonly sure: number;
  /** times번째로 만났을 때 등록되는지. luck은 0 이상 1 미만의 운 */
  accepts(times: number, luck: number): boolean;
}

export type CollectRuleFactory = (def: CollectRuleDef) => ICollectRule;

export class CollectRuleRegistry extends Registry<CollectRuleFactory> {
  constructor() {
    super('collect rule kind');
  }
}
