import type { IScene } from './IScene.js';
import type { Renderer } from './Renderer.js';
import { Registry } from './Registry.js';

/**
 * 씬 등록과 전환을 담당한다. 전환 요청은 다음 프레임 시작에 적용해
 * update 도중에 씬이 바뀌는 문제를 막는다.
 */
export class SceneManager {
  private readonly scenes = new Registry<IScene>('scene');
  private current: IScene | null = null;
  private pending: { key: string; data?: unknown } | null = null;

  register(key: string, scene: IScene): this {
    this.scenes.register(key, scene);
    return this;
  }

  change(key: string, data?: unknown): void {
    this.pending = { key, data };
  }

  update(dt: number): void {
    if (this.pending) {
      const { key, data } = this.pending;
      this.pending = null;
      this.current?.exit();
      this.current = this.scenes.get(key);
      this.current.enter(data);
    }
    this.current?.update(dt);
  }

  /** 화면이 가려졌음을 지금 씬에 알린다. */
  hide(): void {
    this.current?.onHide?.();
  }

  render(r: Renderer): void {
    this.current?.render(r);
  }
}
