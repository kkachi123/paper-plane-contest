import type { DemoRun } from './DemoRun.js';

/** 화면 표현 하나. 같은 판(DemoRun)을 읽기만 하고 규칙에는 손대지 않는다. */
export interface ILookView {
  /** 화면 픽셀 크기와 논리 높이(너비는 항상 360) */
  resize(cssW: number, cssH: number, logicalH: number): void;
  render(run: DemoRun): void;
}
