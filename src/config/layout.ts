import type { ButtonStyle } from '../core/ui/CanvasButton.js';
import type { Rect } from '../core/math.js';
import { theme } from './theme.js';

/** 글자 크기(논리 px). */
const type = {
  hero: 64,
  title: 52,
  heading: 44,
  score: 26,
  emphasis: 24,
  body: 20,
  label: 18,
  small: 15,
} as const;

/** 화면 배치, 글자 크기, 버튼 모양. 화면 좌표는 모두 여기에 둔다. */
export const layout = {
  type,
  primaryButton: { fill: theme.ink, stroke: theme.inkDark, textColor: theme.white, fontSize: 26, radius: 14 } satisfies ButtonStyle,
  secondaryButton: { fill: theme.paper, stroke: theme.ink, textColor: theme.ink, fontSize: 20, radius: 12 } satisfies ButtonStyle,
  smallButton: { fill: theme.paper, stroke: theme.ink, textColor: theme.ink, fontSize: 18, radius: 10 } satisfies ButtonStyle,
  title: {
    planeY: 150,
    planeSize: 30,
    bobAmp: 6,
    bobSpeed: 2.2,
    titleY: 250,
    howToY: 292,
    howTo2Y: 318,
    bestY: 586,
    versionY: 618,
    start: { x: 80, y: 360, w: 200, h: 60 } satisfies Rect,
    tuning: { x: 80, y: 436, w: 200, h: 48 } satisfies Rect,
    diagram: { x: 80, y: 496, w: 200, h: 48 } satisfies Rect,
  },
  result: {
    /** 결과 화면에서 배경이 흐르는 속도 배율 */
    bgSpeed: 0.3,
    headingY: 150,
    scoreY: 236,
    bestY: 274,
    statsY: 330,
    retry: { x: 80, y: 420, w: 200, h: 60 } satisfies Rect,
    toTitle: { x: 80, y: 496, w: 200, h: 48 } satisfies Rect,
  },
  hud: {
    /** 점수·체력 뒤에 까는 띠의 높이 */
    bandH: 76,
    pause: { x: 296, y: 12, w: 52, h: 36 } satisfies Rect,
    heartX: 20,
    heartY: 30,
    heartSize: 9,
    heartGap: 24,
    timeX: 20,
    timeY: 64,
    scoreX: 284,
    scoreY: 38,
  },
} as const;

export type LayoutDef = typeof layout;
