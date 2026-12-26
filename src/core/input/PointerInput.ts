import type { Vec2 } from '../math.js';
import type { IInput } from './IInput.js';

export interface PointerInputOptions {
  /** 이 거리(논리 좌표)보다 덜 움직이고 떼면 탭으로 본다. */
  tapMaxMove: number;
  /** 이 시간(초)보다 짧게 누르고 떼면 탭으로 본다. */
  tapMaxSec: number;
}

/** Pointer Events로 터치와 마우스를 같은 코드로 처리한다. 한 손가락만 추적한다. */
export class PointerInput implements IInput {
  private activeId: number | null = null;
  private lastPos: Vec2 = { x: 0, y: 0 };
  private startPos: Vec2 = { x: 0, y: 0 };
  private startTime = 0;
  private moved = 0;
  private drag: Vec2 = { x: 0, y: 0 };
  private tap: Vec2 | null = null;

  constructor(
    target: HTMLElement,
    private readonly toLogical: (clientX: number, clientY: number) => Vec2,
    private readonly options: PointerInputOptions,
  ) {
    target.addEventListener('pointerdown', this.onDown);
    target.addEventListener('pointermove', this.onMove);
    target.addEventListener('pointerup', this.onUp);
    target.addEventListener('pointercancel', this.onCancel);
  }

  get pressing(): Vec2 | null {
    return this.activeId !== null && this.moved <= this.options.tapMaxMove ? this.startPos : null;
  }

  get touching(): boolean {
    return this.activeId !== null;
  }

  consumeDragDelta(): Vec2 {
    const d = this.drag;
    this.drag = { x: 0, y: 0 };
    return d;
  }

  consumeTap(): Vec2 | null {
    const t = this.tap;
    this.tap = null;
    return t;
  }

  private readonly onDown = (e: PointerEvent): void => {
    if (this.activeId !== null) return;
    this.activeId = e.pointerId;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    this.lastPos = this.toLogical(e.clientX, e.clientY);
    this.startPos = this.lastPos;
    this.startTime = performance.now();
    this.moved = 0;
  };

  private readonly onMove = (e: PointerEvent): void => {
    if (e.pointerId !== this.activeId) return;
    const p = this.toLogical(e.clientX, e.clientY);
    const dx = p.x - this.lastPos.x;
    const dy = p.y - this.lastPos.y;
    this.drag = { x: this.drag.x + dx, y: this.drag.y + dy };
    this.moved += Math.abs(dx) + Math.abs(dy);
    this.lastPos = p;
  };

  private readonly onUp = (e: PointerEvent): void => {
    if (e.pointerId !== this.activeId) return;
    const elapsed = (performance.now() - this.startTime) / 1000;
    if (this.moved <= this.options.tapMaxMove && elapsed <= this.options.tapMaxSec) this.tap = this.startPos;
    this.activeId = null;
  };

  private readonly onCancel = (e: PointerEvent): void => {
    if (e.pointerId === this.activeId) this.activeId = null;
  };
}
