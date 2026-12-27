import type { UiMoment } from '../config/feedback.js';
import type { SceneManager } from '../core/SceneManager.js';
import type { WindowStack } from '../core/ui/WindowStack.js';

/** 기기의 뒤로 가기: 열린 창, 지금 화면이 할 일, 처음 화면으로 가기 순서로 하나만 한다. */
export class BackKey {
  constructor(
    private readonly scenes: SceneManager,
    private readonly windows: WindowStack,
    private readonly cues: { play(moment: UiMoment): void },
    private readonly home: string,
  ) {}

  /** 더 할 일이 없어 게임을 꺼도 되면 false */
  readonly press = (): boolean => {
    if (this.scenes.isCovering || this.windows.back() || this.scenes.back()) return true;
    if (this.scenes.currentKey === this.home) return false;
    this.cues.play('tap');
    this.scenes.change(this.home);
    return true;
  };
}
