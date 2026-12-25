import type { Vec2 } from '../math.js';
import type { Renderer } from '../Renderer.js';

export interface IButton {
  hit(p: Vec2 | null): boolean;
  render(r: Renderer, pressed?: boolean): void;
}

interface Item<M> {
  button: IButton;
  /** 할 일. 순간 이름을 돌려주면 기본 신호 대신 그것을 낸다 */
  run: () => M | void;
  cue: M;
}

/** 화면 하나의 버튼 묶음. 눌린 버튼을 찾아 할 일을 하고, 버튼마다 정한 신호(소리, 진동)를 낸다. */
export class ButtonGroup<M extends string> {
  private readonly items: Item<M>[] = [];
  private pressing: Vec2 | null = null;

  constructor(private readonly signal: { play(moment: M): void }) {}

  add(button: IButton, cue: M, run: () => M | void): this {
    this.items.push({ button, cue, run });
    return this;
  }

  /** 버튼이 눌렸으면 true. pressing은 손가락이 닿아 있는 자리로, 눌린 모양을 그리는 데 쓴다. */
  update(tap: Vec2 | null, pressing: Vec2 | null): boolean {
    this.pressing = pressing;
    const item = this.items.find((i) => i.button.hit(tap));
    if (!item) return false;
    this.pressing = null;
    this.signal.play(item.run() ?? item.cue);
    return true;
  }

  render(r: Renderer): void {
    for (const { button } of this.items) button.render(r, button.hit(this.pressing));
  }
}
