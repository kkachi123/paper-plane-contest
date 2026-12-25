import type { IInput } from '../input/IInput.js';
import type { Vec2 } from '../math.js';
import type { Renderer } from '../Renderer.js';

/** 씬 위에 뜨는 창의 계약. */
export interface IWindow {
  onOpen(): void;
  update(dt: number, tap: Vec2 | null, pressing: Vec2 | null): void;
  render(r: Renderer): void;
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
    this.list.pop();
  }

  clear(): void {
    this.list.length = 0;
  }

  update(dt: number, input: IInput): void {
    input.consumeDragDelta();
    this.list[this.list.length - 1]?.update(dt, input.consumeTap(), input.pressing);
  }

  render(r: Renderer): void {
    this.list[this.list.length - 1]?.render(r);
  }
}
