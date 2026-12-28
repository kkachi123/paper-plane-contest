import type { IInput } from '../input/IInput.js';
import type { Vec2 } from '../math.js';
import type { Renderer } from '../Renderer.js';

/** 손가락으로 미는 동작 */
export interface Slide {
  /** 이번 프레임에 움직인 거리 */
  by: Vec2;
  touching: boolean;
}

/** 씬 위에 뜨는 창의 계약. */
export interface IWindow {
  onOpen(): void;
  update(dt: number, tap: Vec2 | null, pressing: Vec2 | null, slide: Slide): void;
  render(r: Renderer): void;
  /** 기기의 뒤로 가기. 없으면 뒤의 씬이 맡는다 */
  onBack?(): void;
  /** 닫힐 때 치울 것 */
  onClose?(): void;
}

/** 겹쳐 열린 창들. 맨 위 창만 보이고 입력을 받으며, 하나라도 열려 있으면 뒤의 씬은 멈춘다. */
export class WindowStack {
  private readonly list: IWindow[] = [];

  get isOpen(): boolean {
    return this.list.length > 0;
  }

  has(w: IWindow): boolean {
    return this.list.includes(w);
  }

  open(w: IWindow): void {
    this.list.push(w);
    w.onOpen();
  }

  /** 맨 위 창을 닫는다. 아래에 창이 있으면 다시 보인다. */
  close(): void {
    this.list.pop()?.onClose?.();
  }

  /** 뒤로 가기를 맨 위 창에 알린다. 창이 맡았으면 true */
  back(): boolean {
    const top = this.list[this.list.length - 1];
    if (!top?.onBack) return false;
    top.onBack();
    return true;
  }

  clear(): void {
    while (this.isOpen) this.close();
  }

  update(dt: number, input: IInput): void {
    const slide = { by: input.consumeDragDelta(), touching: input.touching };
    this.list[this.list.length - 1]?.update(dt, input.consumeTap(), input.pressing, slide);
  }

  render(r: Renderer): void {
    this.list[this.list.length - 1]?.render(r);
  }
}
