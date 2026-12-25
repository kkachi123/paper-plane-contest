import type { LayoutDef } from '../../config/layout.js';
import type { ThemeDef } from '../../config/types.js';
import type { Renderer } from '../../core/Renderer.js';
import type { Actor } from '../stage/StageFrame.js';

/** 캐릭터 머리 위 표시: 고민할 때 점 세 개, 알았을 때 느낌표. */
export class HeadMark {
  constructor(
    private readonly theme: ThemeDef,
    private readonly layout: () => LayoutDef,
  ) {}

  render(r: Renderer, a: Actor, time: number): void {
    const m = this.layout().mark;
    const t = this.theme;
    const y = a.y - ((a.pose.mark === 'bang' ? m.bangAbove : m.above) + a.pose.hop) * a.size;
    if (a.pose.mark === 'dots') {
      // 하나씩 차례로 떠오른다
      const shown = Math.floor(time * 2.5) % 4;
      for (let i = 0; i < 3; i++) if (i < shown) r.circle(a.x + (i - 1) * m.dotGap * a.size, y, m.dotR * a.size, t.white, t.navy, 3);
    } else if (a.pose.mark === 'bang') {
      const size = m.bangSize * a.size * (1 + Math.max(0, 0.5 - time * 3));
      r.text('!', a.x, y + size * 0.36, { size, color: t.coral, align: 'center', outline: { color: t.white, width: 9 } });
    }
  }
}
