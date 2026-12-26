import type { UpgradeDef } from '../../config/types.js';
import { gainAt } from '../economy/UpgradeService.js';

/** 0~1을 %로 적는다. 1%보다 잘게 나뉠 때만 소수 한 자리를 쓴다. */
export const percent = (v: number): string => `${Number((v * 100).toFixed(1))}%`;

/** level단계에서 얻는 양: +60%, +2 */
export const amountText = (def: UpgradeDef, level: number): string => `+${def.unit === 'percent' ? percent(gainAt(def, level)) : gainAt(def, level)}`;

export const effectText = (def: UpgradeDef, level: number): string => `${def.effect} ${amountText(def, level)}`;
