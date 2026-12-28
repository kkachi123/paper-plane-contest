import type { IScene } from './IScene.js';
import type { Renderer } from './Renderer.js';
import { Registry } from './Registry.js';

/** 화면을 덮었다가 걷는 가리개. u는 0(안 보임) → 1(다 덮음) → 2(다 걷음). */
export interface ICurtain {
  render(r: Renderer, u: number): void;
}

export interface ChangeOptions {
  /** false면 가리개 없이 바로 바꾼다(앞뒤 장면이 이어질 때) */
  cover?: boolean;
  /** 지금 씬이 끝나고 다음 씬을 열기 전에 할 일. 화면을 덮었으면 다 덮인 순간이다 */
  between?: () => void;
}

/**
 * 씬 등록과 전환을 담당한다. 화면을 덮은 뒤에 씬을 바꾸고 다시 걷는다.
 * 바로 바꿀 때도 다음 프레임 시작에 적용해 update 도중에 씬이 바뀌는 문제를 막는다.
 */
export class SceneManager {
  private scenes = new Registry<IScene>('scene');
  private current: IScene | null = null;
  private key = '';
  private pending: { key: string; data?: unknown; between?: () => void } | null = null;
  /** 가리개의 진행(0~2). 쉬는 동안 2 */
  private u = 2;

  constructor(
    private readonly curtain: ICurtain,
    /** 덮는 데, 걷는 데 걸리는 시간(초) */
    private readonly sec: { cover: number; reveal: number },
  ) {}

  register(key: string, scene: IScene): this {
    this.scenes.register(key, scene);
    return this;
  }

  /** 등록한 씬을 모두 비운다. 새로 만든 씬으로 갈아 끼울 때 쓴다. */
  clear(): void {
    this.scenes = new Registry<IScene>('scene');
  }

  change(key: string, data?: unknown, { cover = true, between }: ChangeOptions = {}): void {
    this.pending = { key, data, between };
    if (cover && this.current) this.u = 0;
  }

  /** 화면을 덮는 중. 이 동안에는 아무것도 누를 수 없다 */
  get isCovering(): boolean {
    return this.u < 1;
  }

  /** 다른 씬으로 가기로 했다 */
  get isChanging(): boolean {
    return this.pending !== null;
  }

  get currentKey(): string {
    return this.key;
  }

  /** 가리개를 움직이고, 다 덮으면 씬을 바꾼다. */
  advance(dt: number): void {
    this.u = this.u < 1 ? Math.min(1, this.u + dt / this.sec.cover) : Math.min(2, this.u + dt / this.sec.reveal);
    if (this.isCovering || !this.pending) return;
    const { key, data, between } = this.pending;
    this.pending = null;
    this.current?.exit();
    between?.();
    this.key = key;
    this.current = this.scenes.get(key);
    this.current.enter(data);
  }

  update(dt: number): void {
    this.current?.update(dt);
  }

  /** 화면이 가려졌음을 지금 씬에 알린다. */
  hide(): void {
    this.current?.onHide?.();
  }

  /** 뒤로 가기를 지금 씬에 알린다. 씬이 할 일을 했으면 true */
  back(): boolean {
    return this.current?.onBack?.() ?? false;
  }

  render(r: Renderer): void {
    this.current?.render(r);
  }

  /** 가리개. 창보다도 위에 그린다. */
  renderCurtain(r: Renderer): void {
    if (this.u < 2) this.curtain.render(r, this.u);
  }
}
