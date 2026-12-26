import type { LayoutDef } from '../../config/layout.js';
import type { MomentumDef } from '../../config/momentum.js';
import type { TextDef } from '../../config/text.js';
import type { ThemeDef } from '../../config/types.js';
import { clamp, type Rect } from '../../core/math.js';
import type { Renderer } from '../../core/Renderer.js';
import { label } from './label.js';

/** 기세 막대. 단계마다 한 칸이고, 오르면 그 칸이 번쩍이고 맞아서 꺾이면 잃은 만큼이 조각나 떨어진다. */
export class MomentumGauge {
  private flash = 0;
  /** 떨어지는 조각들: 잃은 구간(0~1)과 지난 시간 */
  private shards: { from: number; to: number; age: number } | null = null;

  constructor(
    private readonly theme: ThemeDef,
    private readonly text: TextDef,
    private readonly layout: () => LayoutDef,
    private readonly def: MomentumDef,
  ) {}

  raised(): void {
    this.flash = 1;
  }

  broken(from: number, to: number): void {
    this.shards = { from: this.along(from), to: this.along(to), age: 0 };
  }

  update(dt: number): void {
    const { flashSec, shard } = this.layout().hud.momentum;
    this.flash = Math.max(0, this.flash - dt / flashSec);
    if (this.shards && (this.shards.age += dt) > shard.sec) this.shards = null;
  }

  render(r: Renderer, value: number, stage: number): void {
    const { theme: t, text, def } = this;
    const { x, y, labelX, w, h, gap, flash, shard, mulGap, size, baseline } = this.layout().hud.momentum;
    const { stages } = def;
    const jolt = this.shards ? Math.sin(this.shards.age * 60) * shard.jolt * (1 - this.shards.age / shard.sec) : 0;
    const cell = (w - gap * (stages.length - 1)) / stages.length;
    const color = stages[stage - 1]?.color ?? t.white;
    label(r, t, text.momentum, labelX, y + baseline, size, { align: 'left', color });
    stages.forEach((s, i) => {
      const grow = i === stage - 1 ? this.flash * flash : 0;
      const box: Rect = { x: x + i * (cell + gap) + jolt - grow, y: y - grow, w: cell + grow * 2, h: h + grow * 2 };
      r.roundRect(box.x, box.y, box.w, box.h, box.h * 0.35, t.empty, t.navy, 2.5);
      const from = i > 0 ? stages[i - 1].at : 0;
      // 오른 칸은 조금 줄어도 단계가 내려갈 때까지 꽉 찬 채로 둔다
      const fill = i < stage ? 1 : clamp((value - from) / (s.at - from), 0, 1);
      if (fill > 0.04) r.roundRect(box.x, box.y, Math.max(box.h * 0.7, box.w * fill), box.h, box.h * 0.35, i < stage ? (grow > flash * 0.5 ? t.white : s.color) : t.white, t.navy, 2.5);
    });
    if (stage > 0) label(r, t, `${stages[stage - 1].boost}${text.times}`, x + w + mulGap, y + baseline, size, { align: 'left', color });
    this.drop(r, { x, y, w, h });
  }

  private drop(r: Renderer, bar: Rect): void {
    if (!this.shards) return;
    const { shard: S } = this.layout().hud.momentum;
    const { from, to, age } = this.shards;
    const u = age / S.sec;
    r.withAlpha(1 - u * u, () => {
      for (let i = 0; i < S.count; i++) {
        const at = to + ((from - to) * (i + 0.5)) / S.count;
        const stage = this.def.stages[Math.min(this.def.stages.length - 1, Math.floor(at * this.def.stages.length))];
        const side = i % 2 ? 1 : -1;
        r.roundRect(bar.x + at * bar.w - S.size / 2 + side * S.spread * u, bar.y + (i % 3) * 2 - S.hop * u + S.fall * u * u, S.size, S.size * 0.8, 2, stage.color, this.theme.navy, 2);
      }
    });
  }

  /** 기세가 막대의 어디쯤인지(0~1). 칸의 너비는 모두 같다. */
  private along(value: number): number {
    const { stages } = this.def;
    return stages.reduce((sum, s, i) => {
      const from = i > 0 ? stages[i - 1].at : 0;
      return sum + clamp((value - from) / (s.at - from), 0, 1) / stages.length;
    }, 0);
  }
}
