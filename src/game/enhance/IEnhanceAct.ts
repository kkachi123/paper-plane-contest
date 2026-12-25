import type { G } from '../stage/sprites.js';

/** 강화 연출이 지금 어디까지 왔는지. */
export interface ActState {
  /** 시작한 뒤의 시간(초). 연출 길이에서 멈춘다 */
  t: number;
  /** 결과가 나온 뒤의 시간. 아직이면 0 */
  after: number;
  /** null이면 아직 결과를 모른다 */
  success: boolean | null;
  /** 강화하는 비행기의 모형 id */
  plane: string;
}

/** 강화 연출 한 종류. 원점은 비행기의 한가운데, 단위는 화면의 px. 새 연출은 이 계약을 지켜 하나 더 만든다. */
export type EnhanceAct = (g: G, s: ActState) => void;
