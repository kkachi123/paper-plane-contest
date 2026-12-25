import type { LayoutDef } from '../../config/layout.js';
import type { ThemeDef } from '../../config/types.js';
import type { Renderer } from '../../core/Renderer.js';
import { poses } from '../character/poses.js';
import type { CheerState } from '../systems/CheerSystem.js';
import type { Actor } from '../stage/StageFrame.js';
import { SpeechBubble } from './SpeechBubble.js';

/** 응원석: CheerSystem이 정한 자리, 자세, 대사를 화면에 옮긴다. */
export class CheerView {
  private readonly bubble: SpeechBubble;

  constructor(
    theme: ThemeDef,
    private readonly layout: () => LayoutDef,
  ) {
    this.bubble = new SpeechBubble(theme, layout);
  }

  actor(s: CheerState): Actor | null {
    if (s.shown <= 0) return null;
    const spot = this.layout().cheer[s.spot];
    const hidden = (1 - s.shown) ** 2;
    return { x: spot.x + spot.hideX * hidden, y: spot.y + spot.hideY * hidden, size: spot.size, pose: poses[s.pose](s.poseTime) };
  }

  render(r: Renderer, s: CheerState): void {
    if (!s.line || s.shown < 0.8) return;
    const { cheer } = this.layout();
    const spot = cheer[s.spot];
    this.bubble.render(r, s.line, spot.x + spot.size * 1.25 + cheer.bubble.gap, spot.y - spot.size * 2.5, s.spot === 'pop' ? 'loud' : 'calm');
  }
}
