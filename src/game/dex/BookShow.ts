import type { bookShow } from '../../config/bookshelf.js';
import { clamp } from '../../core/math.js';

/** 책을 책장에서 꺼내 펼치고 다시 꽂는 연출의 시간만 센다. 0이면 꽂혀 있고 1이면 다 펼쳐졌다. */
export class BookShow {
  private at = 0;
  private goal = 0;

  constructor(private readonly def: typeof bookShow) {}

  open(): void {
    this.goal = 1;
  }

  close(): void {
    this.goal = 0;
  }

  /** 바로 끝으로 간다. */
  skip(): void {
    this.at = this.goal;
  }

  /** 처음처럼 꽂아 둔다. */
  reset(): void {
    this.at = this.goal = 0;
  }

  update(dt: number): void {
    const { openSec, closeSec } = this.def;
    this.at = this.goal > this.at ? Math.min(this.goal, this.at + dt / openSec) : Math.max(this.goal, this.at - dt / closeSec);
  }

  get moving(): boolean {
    return this.at !== this.goal;
  }

  /** 책장에 꽂혀 있다. */
  get isAway(): boolean {
    return this.at === 0 && this.goal === 0;
  }

  /** 다 펼쳐져서 읽을 수 있다. */
  get isOpen(): boolean {
    return this.at === 1 && this.goal === 1;
  }

  /** 단계마다 얼마나 진행됐는지(0~1). 부드럽게 시작하고 멈춘다. */
  part(name: 'pull' | 'turn' | 'cover'): number {
    const [from, to] = this.def[name];
    const u = clamp((this.at - from) / (to - from), 0, 1);
    return u * u * (3 - 2 * u);
  }
}
