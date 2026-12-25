import type { Renderer } from '../../core/Renderer.js';
import type { ThemeDef, WorldDef } from '../../config/types.js';

/** 아래로 흘러가는 줄 노트 배경. */
export class NotebookBackground {
  private offset = 0;

  constructor(
    private readonly world: WorldDef,
    private readonly theme: ThemeDef,
  ) {}

  update(dt: number): void {
    this.offset = (this.offset + this.world.scrollSpeed * dt) % this.theme.ruleGap;
  }

  render(r: Renderer): void {
    const { width, height } = this.world;
    const t = this.theme;
    r.fillRect(0, 0, width, height, t.paper);
    for (let y = this.offset - t.ruleGap; y < height; y += t.ruleGap) r.line(0, y, width, y, t.rule, 1);
    r.line(t.marginX, 0, t.marginX, height, t.margin, 1.5);
  }
}
