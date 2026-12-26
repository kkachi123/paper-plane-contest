import type { ButtonStyle } from '../core/ui/CanvasButton.js';
import type { Rect } from '../core/math.js';
import { theme } from './theme.js';
import { world } from './world.js';

/** 글자 크기(논리 px). */
const type = { record: 76, hero: 60, title: 56, heading: 40, distance: 30, score: 25, emphasis: 22, body: 18, label: 16, small: 14 } as const;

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
    title: {
      topY: 66 + spare * 0.12,
      bottomY: 124 + spare * 0.12,
      questionY: 156 + spare * 0.14,
      questionGap: 23,
      hero: { x: cx, y: h - 226 - spare * 0.12, size: 28 + spare * 0.07 },
      /** 아이들이 줄지어 서는 범위(발 위치) */
      crowd: { top: 252 + spare * 0.22, bottom: h - 196 - spare * 0.09 },
      start: rect(70, h - 186 - spare * 0.08, 220, 60),
      closet: rect(20, h - 108 - spare * 0.05, 102, 44),
      upgrade: rect(129, h - 108 - spare * 0.05, 102, 44),
      records: rect(238, h - 108 - spare * 0.05, 102, 44),
      settings: rect(304, 14, 42, 40),
      bestY: h - 26,
    },
    result: {
      headingY: 42 + spare * 0.08,
      distanceY: 114 + spare * 0.12,
      /** 최고 기록에 얼마나 다가갔는지 */
      bestBar: rect(60, 130 + spare * 0.14, 240, 13),
      bestY: 168 + spare * 0.15,
      hero: { x: cx, y: 316 + spare * 0.42, size: 36 + spare * 0.07 },
      /** 말풍선 높이(머리 반지름 배수). 머리카락을 가리지 않게 바로 위에 띄운다 */
      speechUp: 3.75,
      panel: { x: 20, y: 322 + spare * 0.45, w: 320, radius: 18, pad: 9 },
      /** 골드, 처치, 보스 칸 */
      cell: { h: 58, gap: 7, radius: 12, valueY: 29, labelY: 48 },
      /** 배운 스킬: 아이콘과 그 아래 단계 */
      skills: { size: 28, gap: 6, top: 9, levelY: 44, h: 50 },
      retry: rect(70, h - 138 - spare * 0.08, 220, 60),
      upgrade: rect(54, h - 62 - spare * 0.05, 122, 42),
      toTitle: rect(184, h - 62 - spare * 0.05, 122, 42),
      /** 처음 안내할 때 강화소 버튼이 통통 튀는 높이(px)와 빠르기 */
      hop: { px: 7, speed: 5 },
      /** 말풍선이 기록 글자 자리를 쓰므로, 기록을 먼저 보여 주고 이 시간(초) 동안만 말한다 */
      tip: { from: 2, to: 6.5 },
    },
    upgrade: {
      titleY: 46 + spare * 0.12,
      gold: { x: cx, y: 78 + spare * 0.14 },
      card: { x: 14, y: 90 + spare * 0.16, w: 332, h: 78, gap: 5 + spare * 0.07, radius: 16 },
      padX: 11,
      badge: { size: 50, gap: 10 },
      nameY: 22,
      effectY: 41,
      chanceY: 59,
      /** 단계 막대. 구간이 바뀌는 곳에 금을 긋는다 */
      bar: { y: 65, w: 146, h: 7 },
      buy: { w: 94, h: 38, right: 11, y: 10 },
      /** 확정까지 남은 횟수. 버튼 아래 */
      sureY: 68,
      start: rect(24, h - 78 - spare * 0.12, 200, 50),
      toTitle: rect(236, h - 78 - spare * 0.12, 100, 50),
    },
    /** 출전 준비: 위에는 주인공과 비행기, 가운데는 고르는 칸, 아래는 설명과 버튼 */
    closet: {
      titleY: 38 + spare * 0.08,
      gold: { x: 346, y: 36 + spare * 0.08 },
      hero: { x: 112, y: 188 + spare * 0.36, size: 29 + spare * 0.08 },
      plane: { x: 252, y: 134 + spare * 0.26, zoom: 1.3 + spare * 0.0027, bob: 5, bobSpeed: 2.2 },
      /** 갈아입고 좋아하는 시간 */
      moodSec: 1.1,
      tab: { x: 14, y: 219 + spare * 0.5, w: 51, h: 33, gap: 5.2 },
      tabOn: { fill: theme.gold, stroke: theme.navy, textColor: theme.navy, fontSize: 15, radius: 11, lift: 0 } satisfies ButtonStyle,
      tabOff: { fill: theme.white, stroke: theme.navy, textColor: theme.muted, fontSize: 15, radius: 11, lift: 3 } satisfies ButtonStyle,
      tile: { x: 14, y: 261 + spare * 0.55, w: 106, h: 79, gap: 6, columns: 3, rows: 2, radius: 14, planeY: 30, planeScale: 0.6, nameUp: 7, lockedAlpha: 0.55 },
      /** 칸 안의 주인공: 발 위치와 크기. 머리에 쓰는 것은 머리만 크게, 등에 메는 것은 뒤돌아서 보여 준다 */
      fitting: { suit: { y: 57, size: 12.5 }, hair: { y: 70, size: 15 }, band: { y: 82, size: 19 }, face: { y: 101, size: 26 }, back: { y: 58, size: 12.5, turn: 2.75 } },
      pager: { width: world.width, turnPx: 46, settle: 14, edge: 0.3 },
      dots: { y: 433 + spare * 0.58, gap: 15, r: 3.6 },
      info: { x: 14, y: 443 + spare * 0.62, w: 332, h: 70, radius: 14, nameY: 30, descY: 53, aloneY: 42 },
      /** 가진 비행기의 능력: 왼쪽에 이름, 별, 지금 능력, 다음 능력. 오른쪽에 값과 강화 버튼 */
      ability: { padX: 14, nameY: 23, descY: 43, nextY: 61, starGap: 17, starR: 7.5, priceY: 22, raise: { w: 86, h: 32, right: 10, y: 30 } },
      go: { fill: theme.coral, stroke: theme.navy, textColor: theme.white, fontSize: 21, radius: 14, lift: 4 } satisfies ButtonStyle,
      action: rect(40, h - 78 - spare * 0.12, 170, 50),
      toTitle: rect(222, h - 78 - spare * 0.12, 98, 50),
    },
    /** 강화 연출 화면 */
    enhance: {
      nameY: 42 + spare * 0.1,
      hero: { x: cx, y: 164 + spare * 0.22, size: 26 + spare * 0.05 },
      planeY: 286 + spare * 0.4,
      /** 연출 글자는 결과가 나올 자리에 미리 뜬다 */
      wordY: 462 + spare * 0.55,
      wordSize: 60,
      resultY: 432 + spare * 0.55,
      lineY: 460 + spare * 0.56,
      lineGap: 25,
      goldY: 508 + spare * 0.6,
      again: rect(46, h - 82 - spare * 0.12, 170, 52),
      done: rect(228, h - 82 - spare * 0.12, 86, 52),
    },
    levelUp: {
      titleY: 46 + spare * 0.14,
      hero: { x: cx, y: 198 + spare * 0.4, size: 28.5 + spare * 0.06 },
      hintY: 230 + spare * 0.42,
      /** 빌드 스킬이 오르는 카드가 여럿이면 이 시간(초)마다 안내를 바꾼다 */
      previewSec: 1.8,
      cardX: 24,
      cardW: 312,
      firstCardY: 244 + spare * 0.43,
      cardRadius: 18,
      padX: 18,
      /** 아이콘은 이름 줄 왼쪽에 놓고, 종류와 이름은 그만큼 오른쪽으로 민다 */
      card: { h: 104, gap: 12, badge: { y: 13, size: 50, gap: 12 }, tagY: 26, nameY: 56, descY: 87 },
      /** 카드가 roomy장보다 많으면 납작한 카드로 바꾼다 */
      roomy: 3,
      flatCard: { h: 79 + spare * 0.07, gap: 8, badge: { y: 10, size: 41, gap: 11 }, tagY: 20, nameY: 45, descY: 69 },
      /** 카드 오른쪽 아래의 분류 점수: 글자 크기와, 설명 글자가 비워 두는 폭 */
      gainSize: 14,
      gainW: 84,
      /** 빌드 스킬이 오르는 카드의 바탕색 */
      raisedFill: '#fff2c2',
      /** 분류마다 모은 점수: 제목 아래에 가로로 */
      groups: { x: 24, y: 62 + spare * 0.16, w: 312, h: 13, gap: 12, nameW: 31, cellGap: 3, size: 15, baseline: 12 },
      /** 가진 스킬 칸: 주인공 왼쪽에 세로로 */
      slots: { x: 24, y: 86 + spare * 0.2, size: 22 + spare * 0.03, gap: 3 },
      again: rect(252, 92 + spare * 0.22, 84, 36),
      skip: rect(252, 137 + spare * 0.26, 84, 36),
      dotR: 4.5,
      dotGap: 14,
      /** 카드가 아래에서 차례로 올라온다 */
      enter: { rise: 40, sec: 0.2, gapSec: 0.07 },
      /** 이번에 채워질 점이 깜빡이는 빠르기와 가장 옅을 때의 선명함 */
      blink: { speed: 6, min: 0.2 },
      /** 고른 카드가 커졌다 돌아오는 폭(px)과 시간 */
      chosen: { grow: 9, sec: 0.28 },
    },
    hud: {
      pause: rect(306, 9, 42, 38),
      heartX: 24,
      heartY: 29,
      heartSize: 10,
      heartGap: 25,
      /** 이보다 최대 체력이 많으면 하트 하나와 숫자로 줄여 그린다 */
      heartsMax: 4,
      distanceX: cx,
      distanceY: 39,
      /** 거리 글자 오른쪽에 붙는 속도 */
      speed: { gap: 10, right: 300 },
      /** 경험치 막대 아래의 기세 막대. 단계마다 한 칸이고 오른쪽에 속도 배율이 붙는다. shard는 꺾일 때 떨어지는 조각 */
      momentum: {
        labelX: 14, x: 56, y: 73, w: 150, h: 13, gap: 5, mulGap: 9, size: 15, baseline: 12,
        flash: 4, flashSec: 0.45,
        shard: { count: 9, size: 9, sec: 0.8, spread: 16, hop: 14, fall: 74, jolt: 3 },
      },
      /** 맞은 순간 하트가 떨리는 폭(px) */
      heartShake: 4,
      levelX: 14,
      levelY: 66,
      xpBar: rect(56, 56, 290, 9),
      gold: { x: 346, y: 84 },
      /** 가진 스킬: 골드 아래 오른쪽 끝에 세로로 놓는다. levelY는 아이콘 위 끝에서 잰 단계 글자의 자리. 빌드 스킬은 column만큼 왼쪽 줄에 놓는다 */
      skills: { right: 346, y: 94, size: 26, gap: 10, levelY: 29, levelSize: 12, alpha: 0.92, column: 36 },
      /** 튀어나온 동전이 빨려 드는 자리 */
      coinTo: { x: 322, y: 79 },
      /** 보스전에는 레벨 줄 자리에 보스 이름과 체력 막대가 들어간다 */
      bossBar: rect(116, 53, 230, 15),
      /** 보스가 둘이면 줄을 하나 더 쓰고, 아랫줄이 골드와 겹치지 않게 막대를 줄인다 */
      bossRow: { gap: 23, w: 150 },
    },
    /** 씬 위에 뜨는 창의 공통 모양 */
    window: { dim: 0.6, radius: 22, titleY: 40, popSec: 0.16, popFrom: 0.9 },
    pause: { panel: rect(48, h / 2 - 158, 264, 316), button: { x: 74, y: h / 2 - 98, w: 212, h: 50, gap: 11 } },
    settings: {
      panel: { x: 18, y: h / 2, w: 324 },
      /** 줄은 창 위 끝에서 재고, 조작부는 창 오른쪽 끝에서 잰다 */
      row: { y: 62, h: 54, padX: 20 },
      stepper: { button: 40, fontSize: 28, bar: { w: 9, h: 20, gap: 4 }, gap: 9 },
      switch: { w: 66, h: 34, knob: 13 },
      footer: 84,
      close: { w: 130, h: 42 },
      versionGap: 14,
    },
    career: {
      panel: rect(18, h / 2 - 264, 324, 528),
      row: { y: 68, gap: 27, padX: 22 },
      bossTitleY: 156,
      /** 보스 초상 칸: 한 줄에 넷 */
      boss: { y: 206, columns: 4, cellW: 77, cellH: 98, size: 17, nameY: 42, timesY: 58 },
      close: { w: 130, h: 42, bottom: 60 },
    },
    countdown: { y: h * 0.4, size: 110, popFrom: 1.6 },
    /** 응원하러 튀어나오는 자리(좌상단). hide는 숨을 때 움직이는 거리 */
    cheer: {
      spot: { x: 34, y: 160, size: 18, hideX: -90, hideY: 0 },
      bubble: { gap: 12, padX: 11, h: 31, tail: 7, radius: 12, margin: 6 },
    },
    /** 던질 때마다 나오는 조작 안내. 손가락이 좌우로 reach만큼 오간다 */
    guide: { x: cx, y: h - 78, handY: h - 50, reach: 58, size: 32 },
    /** 새 풍경을 알리는 큰 글자 */
    /** 아이템 이름: 비행기 위로 띄우는 높이와 떠오르는 거리, 화면 끝 여백 */
    itemToast: { sec: 1.1, up: 58, rise: 16, edge: 12 },
    banner: { y: h * 0.33, subGap: 32, showSec: 1.7 },
    coin: { gap: 5, ratio: 0.42, pop: 0.7 },
    mark: { dotR: 0.13, dotGap: 0.42, above: 3.75, bangAbove: 4.2, bangSize: 1.7 },
  };
};

export type LayoutDef = ReturnType<typeof createLayout>;
export type CrowdArea = { top: number; bottom: number };
export type ActorSpot = { x: number; y: number; size: number };
