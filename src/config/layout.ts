import type { ButtonStyle } from '../core/ui/CanvasButton.js';
import type { Rect } from '../core/math.js';
import { theme } from './theme.js';
import { world } from './world.js';

/** 글자 크기(논리 px). */
const type = { hero: 60, title: 56, heading: 40, distance: 30, score: 25, emphasis: 22, body: 18, label: 16, small: 14 } as const;

const outline = 7;
const rect = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });

/**
 * 화면 배치. 너비는 항상 360, 높이는 기기 비율에 따라 달라지므로 높이를 받아 좌표를 만든다.
 * 위쪽 것은 위 끝에서, 아래쪽 것은 아래 끝(h)에서 잰다.
 */
export const createLayout = (h: number) => {
  const cx = world.width / 2;
  /** 가장 작은 화면보다 남는 높이. 사이 간격과 캐릭터 크기에 나눠 준다 */
  const spare = h - world.minHeight;
  return {
    type,
    outline,
    centerX: cx,
    primaryButton: { fill: theme.coral, stroke: theme.navy, textColor: theme.white, fontSize: 27, radius: 18, lift: 5 } satisfies ButtonStyle,
    secondaryButton: { fill: theme.white, stroke: theme.navy, textColor: theme.navy, fontSize: 18, radius: 14, lift: 4 } satisfies ButtonStyle,
    /** 살 수 있을 때 눈에 띄는 버튼 */
    goldButton: { fill: theme.gold, stroke: theme.navy, textColor: theme.navy, fontSize: 18, radius: 14, lift: 4 } satisfies ButtonStyle,
    mutedButton: { fill: theme.empty, stroke: theme.navy, textColor: theme.navy, fontSize: 18, radius: 14, lift: 0 } satisfies ButtonStyle,
    smallButton: { fill: theme.white, stroke: theme.navy, textColor: theme.navy, fontSize: 15, radius: 10, lift: 3 } satisfies ButtonStyle,
    title: {
      topY: 66 + spare * 0.12,
      bottomY: 124 + spare * 0.12,
      questionY: 156 + spare * 0.14,
      questionGap: 23,
      hero: { x: cx, y: h - 252 - spare * 0.12, size: 28 + spare * 0.07 },
      /** 아이들이 줄지어 서는 범위(발 위치) */
      crowd: { top: 252 + spare * 0.22, bottom: h - 222 - spare * 0.09 },
      start: rect(70, h - 212 - spare * 0.08, 220, 60),
      upgrade: rect(54, h - 138 - spare * 0.05, 122, 40),
      records: rect(184, h - 138 - spare * 0.05, 122, 40),
      tuning: rect(54, h - 88 - spare * 0.03, 122, 36),
      diagram: rect(184, h - 88 - spare * 0.03, 122, 36),
      sound: rect(284, 12, 64, 32),
      bestY: h - 30,
      versionY: h - 11,
    },
    result: {
      headingY: 56 + spare * 0.1,
      distanceY: 118 + spare * 0.12,
      bestY: 146 + spare * 0.13,
      hero: { x: cx, y: 316 + spare * 0.45, size: 43 + spare * 0.12 },
      panel: { x: 24, y: 326 + spare * 0.48, w: 312 },
      statsY: 26,
      planeY: 50,
      skillsY: 75,
      skillLineGap: 20,
      skillsPerLine: 3,
      retry: rect(70, h - 138 - spare * 0.08, 220, 60),
      upgrade: rect(54, h - 62 - spare * 0.05, 122, 42),
      toTitle: rect(184, h - 62 - spare * 0.05, 122, 42),
    },
    upgrade: {
      titleY: 50 + spare * 0.12,
      gold: { x: cx, y: 82 + spare * 0.14 },
      card: { x: 18, y: 104 + spare * 0.2, w: 324, h: 78, gap: 10 + spare * 0.05, radius: 16 },
      padX: 16,
      nameY: 29,
      descY: 50,
      dots: { y: 66, r: 3.6, gap: 11 },
      buy: { w: 96, h: 44, right: 14 },
      start: rect(70, h - 130 - spare * 0.1, 220, 58),
      toTitle: rect(115, h - 56 - spare * 0.07, 130, 38),
    },
    levelUp: {
      titleY: 46 + spare * 0.14,
      hero: { x: cx, y: 196 + spare * 0.4, size: 32 + spare * 0.07 },
      hintY: 222 + spare * 0.42,
      cardX: 24,
      cardW: 312,
      cardH: 104,
      firstCardY: 238 + spare * 0.44,
      cardGap: 12,
      cardRadius: 18,
      padX: 18,
      tagY: 26,
      nameY: 56,
      descY: 84,
      dotR: 4.5,
      dotGap: 14,
    },
    hud: {
      pause: rect(300, 12, 46, 32),
      heartX: 24,
      heartY: 29,
      heartSize: 10,
      heartGap: 25,
      /** 이보다 최대 체력이 많으면 하트 하나와 숫자로 줄여 그린다 */
      heartsMax: 4,
      distanceX: cx,
      distanceY: 39,
      levelX: 14,
      levelY: 66,
      xpBar: rect(56, 56, 290, 9),
      gold: { x: 346, y: 84 },
      /** 보스전에는 레벨 줄 자리에 보스 이름과 체력 막대가 들어간다 */
      bossBar: rect(116, 53, 230, 15),
    },
    /** 응원석: 평소 자리(좌하단)와 튀어나오는 자리(좌상단). hide는 숨을 때 움직이는 거리 */
    cheer: {
      corner: { x: 40, y: h - 12, size: 17, hideX: 0, hideY: 90 },
      pop: { x: 34, y: 139, size: 18, hideX: -90, hideY: 0 },
      bubble: { gap: 12, padX: 11, h: 31, tail: 7, radius: 12 },
    },
    /** 진화와 새 풍경을 알리는 큰 글자 */
    banner: { y: h * 0.33, subGap: 32, showSec: 1.7 },
    coin: { gap: 5, ratio: 0.42 },
    mark: { dotR: 0.13, dotGap: 0.42, above: 3.75, bangAbove: 4.2, bangSize: 1.7 },
  };
};

export type LayoutDef = ReturnType<typeof createLayout>;
export type CrowdArea = { top: number; bottom: number };
export type ActorSpot = { x: number; y: number; size: number };
