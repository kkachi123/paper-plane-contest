import type { Renderer } from './Renderer.js';

/** 씬(타이틀, 플레이, 결과 등)이 지켜야 하는 계약. */
export interface IScene {
  enter(data?: unknown): void;
  exit(): void;
  update(dt: number): void;
  render(r: Renderer): void;
  /** 다른 앱으로 가거나 화면이 꺼질 때 */
  onHide?(): void;
  /** 기기의 뒤로 가기. 스스로 할 일을 했으면 true */
  onBack?(): boolean;
}
