import type { Rect } from '../math.js';

export interface TextInputLook {
  size: number;
  color: string;
}

/** 키보드로 글자를 쓰는 칸의 계약. 쓰는 동안에만 글자를 직접 보여 주고, 평소에는 보이지 않은 채 손길만 받는다. */
export interface ITextInput {
  value: string;
  /** 지금 글자를 쓰는 중 */
  readonly focused: boolean;
  /** 이 자리(논리 좌표)에 둔다. 창이 떠 있는 동안 자리가 바뀌면 다시 부른다. */
  place(rect: Rect, look: TextInputLook): void;
  /** 쓰기를 마치고 키보드를 내린다. */
  blur(): void;
  /** 치운다. */
  hide(): void;
  /** 쓰기 시작할 때 한 번 부를 일. 하나만 둔다 */
  onFocus: (() => void) | null;
}
