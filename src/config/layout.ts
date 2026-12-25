import type { ButtonStyle } from '../core/ui/CanvasButton.js';
import type { Rect } from '../core/math.js';
import { theme } from './theme.js';

/** 화면 배치와 버튼 모양. */
export const layout = {
  primaryButton: { fill: theme.ink, stroke: theme.inkDark, textColor: theme.white, fontSize: 26, radius: 14 } satisfies ButtonStyle,
  secondaryButton: { fill: theme.paper, stroke: theme.ink, textColor: theme.ink, fontSize: 20, radius: 12 } satisfies ButtonStyle,
  title: {
    start: { x: 80, y: 360, w: 200, h: 60 } satisfies Rect,
    tuning: { x: 80, y: 436, w: 200, h: 48 } satisfies Rect,
    diagram: { x: 80, y: 496, w: 200, h: 48 } satisfies Rect,
  },
  result: {
    retry: { x: 80, y: 420, w: 200, h: 60 } satisfies Rect,
    toTitle: { x: 80, y: 496, w: 200, h: 48 } satisfies Rect,
  },
  hud: {
    pause: { x: 296, y: 12, w: 52, h: 36 } satisfies Rect,
    heartSize: 9,
    heartGap: 24,
  },
} as const;
