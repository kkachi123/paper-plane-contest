import type { Vec2 } from '../math.js';

/** 게임이 입력에 대해 아는 것은 이 인터페이스뿐이다(터치, 마우스 구현과 분리). */
export interface IInput {
  /** 마지막 호출 이후 누적된 드래그 이동량(논리 좌표). 호출하면 0으로 초기화된다. */
  consumeDragDelta(): Vec2;
  /** 마지막 호출 이후 발생한 탭 위치. 없으면 null. */
  consumeTap(): Vec2 | null;
  readonly isPointerDown: boolean;
}
