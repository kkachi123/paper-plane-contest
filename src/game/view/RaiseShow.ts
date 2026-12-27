import { raise as def, type FlairDef } from '../../config/flairs.js';
import type { FxDef } from '../../config/types.js';
import type { Vec2 } from '../../core/math.js';
import type { FxSystem } from '../fx/FxSystem.js';
import { confetti } from '../fx/confetti.js';

/** 비행기의 모형과 화려함. */
export interface Dress {
  model: string;
  flair: FlairDef;
}

/** 터질 자리와, 마지막 단계인지. */
interface Burst {
  at: () => Vec2;
  grand: boolean;
}

/** 비행기 능력을 키운 순간의 연출: 하얗게 달아올랐다가 새 모습으로 펑 하고 바뀐다. 시간과 세기만 계산한다. */
export class RaiseShow {
  private time = Infinity;
  private before: Dress | null = null;
  private popped = true;
  private burst: Burst = { at: () => ({ x: 0, y: 0 }), grand: false };

  constructor(
    private readonly fx: FxSystem,
    private readonly fxDef: FxDef,
    private readonly width: number,
  ) {}

  /** before는 바뀌기 전의 모습. 키운 비행기가 화면에 보이지 않으면 null이고, 별만 채워진다. 연달아 눌러도 처음부터 다시 보여 준다. */
  start(before: Dress | null, burst: Burst): void {
    this.before = before;
    this.burst = burst;
    this.time = 0;
    this.popped = false;
  }

  stop(): void {
    this.time = Infinity;
    this.popped = true;
  }

  update(dt: number): void {
    this.time += dt;
    if (this.popped || this.time < def.chargeSec) return;
    this.popped = true;
    this.pop(this.burst.at(), this.burst.grand);
  }

  /** 바뀌기 전이면 예전 모습, 아니면 null. */
  get old(): Dress | null {
    return this.time < def.chargeSec ? this.before : null;
  }

  /** 비행기를 덮는 하얀빛(0~1). */
  get white(): number {
    if (!this.before) return 0;
    const { chargeSec, fadeSec } = def;
    return this.time < chargeSec ? this.time / chargeSec : Math.max(0, 1 - (this.time - chargeSec) / fadeSec);
  }

  /** 비행기 크기 배율: 움츠렸다가 커지고 제 크기로 돌아온다. */
  get scale(): number {
    if (!this.before) return 1;
    if (this.time < def.chargeSec) return 1 - def.squeeze * (this.time / def.chargeSec);
    return 1 + def.grow * this.settle;
  }

  /** 방금 채워진 별의 크기 배율. 터지기 전에는 0. */
  get star(): number {
    return this.time < def.chargeSec ? 0 : 1 + def.starGrow * this.settle;
  }

  private get settle(): number {
    return Math.max(0, 1 - (this.time - def.chargeSec) / def.settleSec) ** 2;
  }

  private pop({ x, y }: Vec2, grand: boolean): void {
    const { fx } = this;
    if (grand) confetti(fx, this.fxDef, this.width);
    if (!this.before) return;
    const n = grand ? def.grandMul : 1;
    fx.add({ kind: 'glow', x, y, size: def.glow * n, color: def.colors[0], sec: def.settleSec });
    for (let i = 0; i < 2; i++) fx.add({ kind: 'ring', x, y, size: def.ring * (1 - i * 0.25), color: def.colors[i], sec: 0.35 + i * 0.1 });
    for (let i = 0; i < def.stars * n; i++) fx.burst(def.speed * (0.5 + Math.random()), { kind: i % 2 ? 'star' : 'flare', x, y, size: def.starSize * (0.7 + Math.random() * 0.6), color: def.colors[i % def.colors.length], sec: 0.4 + Math.random() * 0.4 });
  }
}
