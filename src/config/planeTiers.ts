import { dashes, gearMark, rim, starMark, tube, type P3, type PanelDef } from './planeShapes.js';

/** 능력을 한 단계 키웠을 때 달라지는 모습. 앞 단계 위에 덧붙인다. */
export interface PlaneTierDef {
  /** 바꿔 칠할 색: 원래 색 → 새 색 */
  recolor?: Record<string, string>;
  panels: PanelDef[];
  /** 날개가 길어졌으면 새 날개 끝 */
  tip?: P3;
  /** 불꽃이 나오는 곳이 늘었으면 그 자리 */
  flames?: P3[];
}

const RED = '#ff5d73';
const WHITE = '#ffffff';
const GOLD = '#ffc62e';
const GOLD_DARK = '#e39a1c';
const METAL = '#76859c';
const SKY = '#38a5f5';
const DEEP_SKY = '#1f6fd0';
const NAVY = '#2f5d9b';
const MINT = '#14b184';
const MINT_LIGHT = '#8eeccb';
const BLUE = '#2f6bff';
const COAL = '#2f3a57';
const CYAN = '#4fd3ff';
const ORANGE = '#ff8420';
const FLAME = '#ff9a3c';
const AMBER = '#ffcf4a';
const ROSE = '#e25fb8';
const TAPE = '#d9c48a';
const PURPLE = '#7a45dd';
const LILAC = '#c4a4ff';
const SIGHT = '#3d4a66';
const DARK = '#5d6b8a';
const DARK_LIGHT = '#7382a3';
const COPPER = '#c9743a';
const BRASS = '#f0b93c';
const TEAL = '#35a79f';
const LEATHER = '#8f5a30';
const FOREST = '#3f9e6b';
const ICE = '#9fdcff';

/** 비행기마다 1, 2, 3단계. 1단계는 고유한 색과 무늬, 2단계는 날개 모양, 3단계는 금테를 두른 완성형이다. */
export const planeTiers: Record<string, readonly PlaneTierDef[]> = {
  dart: [
    {
      recolor: { [RED]: SKY },
      panels: [
        { points: [[0.6, 0.2, -38], [5.6, 3.9, -25], [1.2, 1, -22]], color: SKY, thick: 2 },
        { points: [[3.4, 3.4, -3], [15, 10.6, 3.5], [16.6, 11.6, 8], [3.5, 3.6, 4]], color: SKY, thick: 1.2 },
      ],
    },
    {
      tip: [30, 21, 27],
      panels: [
        { points: [[6, 4.4, -20], [19, 12.6, -8], [19.6, 13, -3], [9, 6.4, -10]], color: DEEP_SKY, thick: 1 },
        { points: [[17, 11.6, 9], [30, 20, 23], [31, 21, 31], [19, 12.8, 21]], color: DEEP_SKY, thick: 1 },
        { points: [[4, 3.4, 19], [15, 10.2, 20], [12, 8.4, 33]], color: SKY, thick: 1 },
      ],
    },
    {
      panels: [
        ...rim([[0.6, 0.4, -40], [14.5, 10, -1.5], [30, 20.4, 22.5]], [-3.4, 1.5], 0.66, GOLD),
        ...rim([[19, 12.6, -9], [20, 13.2, -2.5]], [-3.4, -1], 0.66, GOLD),
        { points: [[28, 19.4, 21], [32, 31, 28], [31.5, 30, 35], [28.5, 19.8, 30]], color: GOLD, thick: 1 },
        ...starMark(14, 11, 12.5, 6, 0.62, GOLD),
      ],
    },
  ],
  glider: [
    {
      recolor: { [NAVY]: MINT },
      panels: [
        { points: [[7, 6, -17.5], [30.5, 19.4, 4.4], [27, 17.8, 7], [5, 4.8, -12]], color: MINT, thick: 1 },
        { points: [[4, 3.8, -6.5], [20, 13.4, 6.4], [15, 10.6, 8], [3.6, 3.6, -1.5]], color: MINT_LIGHT, thick: 1 },
      ],
    },
    {
      tip: [44, 28, 14],
      panels: [
        { points: [[31, 19, 0], [47, 29, 9], [46, 28.6, 14], [32, 19.6, 7]], color: WHITE, thick: 1.2 },
        { points: [[31, 19, 6.4], [43, 26, 17.4], [40, 24.6, 21], [29, 18, 12]], color: MINT_LIGHT, thick: 1.1 },
        { points: [[27, 17, 11], [35, 21.6, 23], [31, 19.4, 25.4], [22, 14, 13.4]], color: MINT, thick: 1 },
        { points: [[0.6, 3, 14], [12, 9.8, 27], [7, 6.8, 30], [0.6, 3, 24]], color: MINT, thick: 1 },
        { points: [[0.6, 3, 20], [5, 5.6, 27], [0.6, 3, 34]], color: MINT_LIGHT, thick: 1 },
      ],
    },
    {
      panels: [
        ...rim([[0.6, 2, -28], [9.6, 7, -27], [33, 21, 0], [47, 29.6, 8.4]], [-1.4, 3.6], 0.62, GOLD),
        { points: [[43.5, 27, 8], [48, 38, 13], [47, 37, 18], [43, 26.6, 14]], color: GOLD, thick: 1 },
        ...starMark(14.5, 11, -1.5, 6.4, 0.6, GOLD),
      ],
    },
  ],
  jet: [
    {
      recolor: { [RED]: BLUE },
      panels: [
        { points: [[0.6, 0.4, -42], [5, 3.9, -24], [1.4, 2.4, -20]], color: BLUE, thick: 2 },
        { points: [[7, 6.4, -5], [20, 13.4, 5.4], [17.4, 11.8, 8], [7.4, 6.6, 1.5]], color: BLUE, thick: 1 },
      ],
    },
    {
      tip: [38, 23, 26],
      panels: [
        { points: [[5, 4.4, -21], [19, 12.4, -10], [19.4, 12.8, -5], [7, 5.6, -11]], color: COAL, thick: 1 },
        { points: [[1.6, 3.4, -21], [5.4, 6, -10], [4.6, 6, 8], [2.4, 4.6, 8]], color: COAL, thick: 1 },
        { points: [[24, 15, 7.4], [39, 24, 23], [39, 24, 30], [24, 15, 18]], color: BLUE, thick: 1.1 },
        { points: [[9, 7, 12], [17, 23, 28], [16.4, 22, 32], [9.4, 7.4, 22]], color: COAL, thick: 1.1 },
      ],
    },
    {
      panels: [
        ...rim([[0.6, 0.6, -44], [7.6, 5.8, -11], [27, 17, 10.5], [39.4, 24.6, 22.6]], [-2.6, 2.6], 0.62, GOLD),
        ...rim([[19, 12.6, -10.8], [19.8, 13, -4.6]], [-3.2, -1.6], 0.6, GOLD),
        { points: [[0.6, 7, -20], [2.6, 7.6, -8], [0.6, 7.4, 8]], color: CYAN, thick: 1 },
        ...tube(5, 4.4, 14, 23, 3, 4, METAL),
      ],
    },
  ],
  rocket: [
    {
      recolor: { [RED]: ORANGE, [TAPE]: COAL },
      panels: [
        { points: [[0.6, 0.4, -42], [5, 3.9, -24], [1.4, 2.4, -20]], color: ORANGE, thick: 2 },
        { points: [[6.6, 16.4, -10], [15.4, 16.4, -10], [15.4, 16.4, -7], [6.6, 16.4, -7]], color: ORANGE, thick: 0.6 },
      ],
    },
    {
      tip: [37, 23, 28],
      flames: [[23, 17, 26]],
      panels: [
        { points: [[24, 15, 9], [38, 23.4, 22], [38, 23.4, 32], [25, 15.6, 20]], color: ORANGE, thick: 1.1 },
        ...tube(23, 17, -2, 23, 3.7, 3.7, WHITE),
        ...tube(23, 17, -11, -2, 0.6, 3.7, COAL),
        ...tube(23, 17, 23, 26, 3.7, 4.6, METAL),
        { points: [[19, 21, 8], [27, 21, 8], [27, 21, 12], [19, 21, 12]], color: ORANGE, thick: 0.6 },
      ],
    },
    {
      panels: [
        ...tube(11, 11, -23, -11, 0.6, 5, GOLD),
        ...tube(23, 17, -13, -2, 0.6, 4.1, GOLD),
        ...tube(11, 11, 19, 23, 5, 5, GOLD_DARK),
        ...rim([[24, 15.2, 8], [38.6, 24, 21.4], [38.6, 24, 32.4]], [-3, 1.6], 0.6, GOLD),
        ...rim([[0.6, 0.6, -44], [6.6, 5.4, -14]], [-3, 1], 0.6, GOLD),
        { points: [[5.4, 16.6, 3], [16.6, 16.6, 3], [16.6, 16.6, 9], [5.4, 16.6, 9]], color: ORANGE, thick: 0.8 },
      ],
    },
  ],
  phoenix: [
    {
      recolor: { [FLAME]: ROSE },
      panels: [
        { points: [[0.6, 0.4, -38], [5.4, 3.9, -22], [1.4, 2.4, -17]], color: ROSE, thick: 2 },
        { points: [[6, 5.6, -5], [18, 12, -3], [17, 11.6, 3], [5.6, 5.4, 4]], color: AMBER, thick: 1 },
      ],
    },
    {
      tip: [48, 33, 12],
      panels: [
        { points: [[34, 22.6, -5], [51, 36, -4], [48, 34, 4], [33, 22, 3]], color: AMBER, thick: 1.1 },
        { points: [[31, 21, 7], [46, 31.6, 16], [41, 28.4, 21], [28, 19, 13]], color: ROSE, thick: 1.1 },
        { points: [[21, 14.6, 17], [33, 22.6, 32], [27, 18.8, 35], [16, 11, 21]], color: AMBER, thick: 1.1 },
        { points: [[8, 6.4, 22], [21, 13.4, 39], [14, 9.8, 41], [4, 4.6, 26]], color: ROSE, thick: 1 },
        { points: [[5, 4.4, -21], [17, 11.6, -16], [16, 11.2, -12], [6.4, 5.4, -14]], color: ROSE, thick: 1 },
      ],
    },
    {
      panels: [
        ...rim([[0.6, 0.8, -40], [8.4, 6, -15.4], [20, 12.8, -10], [39, 26, -6], [52, 37, -5.4]], [-2.4, 2.6], 0.64, GOLD),
        { points: [[0.6, 7, -24], [2.8, 7.8, -14], [0.6, 7.6, 0]], color: GOLD, thick: 1 },
        ...starMark(12, 9.6, -1.5, 5.6, 0.6, GOLD),
        { points: [[0.6, 4.4, 28], [6, 6.6, 36], [0.6, 4.6, 46]], color: GOLD, thick: 1 },
        { points: [[15, 10.4, 34], [22, 14, 38], [24, 15, 46], [17, 11.4, 42]], color: GOLD, thick: 1 },
      ],
    },
  ],
  champion: [
    {
      recolor: { [RED]: PURPLE },
      panels: [
        { points: [[0.6, 0.6, -44], [5.6, 4.2, -26], [1.6, 3, -20]], color: PURPLE, thick: 2 },
        { points: [[4.4, 6.4, -4], [15, 12.4, 1], [13.4, 11.6, 6], [4.4, 6.4, 3]], color: PURPLE, thick: 1 },
      ],
    },
    {
      tip: [46, 29, 22],
      panels: [
        { points: [[32, 20, 4], [50, 30, 14], [49, 29.6, 20], [32, 20, 12]], color: PURPLE, thick: 1.1 },
        { points: [[31, 19.4, 10], [46, 27.6, 23], [43, 26, 28], [29, 18.4, 17]], color: WHITE, thick: 1.1 },
        { points: [[27, 17, 17], [38, 23, 31], [34, 21, 34], [22, 14.4, 20]], color: LILAC, thick: 1 },
        { points: [[7, 5.4, -25], [21, 13.4, -17], [21, 13.6, -12], [9, 6.6, -16]], color: LILAC, thick: 1 },
      ],
    },
    {
      panels: [
        ...rim([[0.6, 1, -46], [9.6, 7, -17], [33, 21, 3.4], [50.6, 31, 13]], [-1.8, 3.4], 0.62, WHITE),
        ...rim([[21, 13.8, -17.6], [21.6, 14, -11.4]], [-3.4, -1.6], 0.6, WHITE),
        { points: [[0.6, 8, -26], [3, 8.6, -17], [0.6, 8.4, -6]], color: '#ff6fae', thick: 1 },
        { points: [[3, 4.4, 20], [12, 8.4, 30], [7, 6, 32], [0.6, 4, 42], [0.6, 3.6, 22]], color: PURPLE, thick: 1 },
        ...rim([[12, 8.6, 30.4], [6.6, 6, 32.4], [0.6, 4.4, 43]], [-1, -3.4], 0.5, GOLD),
      ],
    },
  ],
  marksman: [
    {
      // 흰 종이를 어둡게 칠한 위장
      recolor: { [WHITE]: DARK, '#eef4fb': DARK_LIGHT, [SIGHT]: '#2b3448' },
      panels: [
        { points: [[6, 5.8, -8], [18, 12.4, 5.4], [16, 11.4, 8.4], [6, 6, -2]], color: AMBER, thick: 1 },
      ],
    },
    {
      tip: [38, 23, 27],
      panels: [
        { points: [[23, 15, 9], [39, 24.4, 23], [38, 23.8, 30], [25, 16, 21]], color: DARK_LIGHT, thick: 1.1 },
        { points: [[31, 19.8, 15.6], [39, 24.8, 23], [38, 24.4, 30], [31.4, 20, 25]], color: AMBER, thick: 1 },
        ...tube(17, 12.6, -20, 4, 1.4, 1.8, '#2b3448'),
        ...tube(17, 12.6, -23, -19.4, 2.4, 2.4, AMBER),
        { points: [[4, 3.6, 18], [14, 9.4, 25], [11, 8, 35], [3, 3.4, 25]], color: DARK, thick: 1 },
      ],
    },
    {
      panels: [
        ...rim([[0.6, 0.8, -30], [5.6, 4.6, -13.4], [26, 16.8, 11.6], [40, 25, 22.4]], [-2.8, 2.4], 0.62, GOLD),
        ...tube(0, 2.4, -38, -35, 3, 3, GOLD),
        ...tube(0, 2.4, -31, -28, 3, 3, GOLD),
        ...starMark(17, 12.8, 13, 5.4, 0.6, GOLD),
        { points: [[11, 15.4, 23], [12.6, 18, 25], [12, 17, 31], [10.6, 14.6, 29]], color: GOLD, thick: 1 },
      ],
    },
  ],
  inventor: [
    {
      recolor: { [TEAL]: PURPLE },
      panels: [
        { points: [[6, 6.6, -10.6], [11, 9.6, -10.2], [11, 9.6, 4.6], [6, 6.6, 5.4]], color: PURPLE, thick: 0.8 },
        { points: [[0.6, 4.6, -14], [4.4, 5.4, -14], [4, 5, 2], [0.6, 4.6, 2]], color: BRASS, thick: 1 },
      ],
    },
    {
      // 엔진 두 개와 뒤쪽 날개
      tip: [42, 26, 2],
      flames: [[23, 13, 10]],
      panels: [
        { points: [[30, 19.4, -13], [43, 26.6, -10], [43, 26.6, 1], [30, 19.4, 3]], color: LILAC, thick: 1.1 },
        ...tube(23, 16, -19, 6, 3.4, 4.2, COPPER),
        ...tube(23, 16, -24, -19, 1, 3.4, BRASS),
        ...tube(23, 16, 6, 10, 4.2, 5, METAL),
        { points: [[24, 19.6, -23.4], [33, 25, -24.4], [33, 25, -21.6], [24, 19.6, -20.8]], color: BRASS, thick: 0.6 },
        { points: [[12, 8.4, 15], [23, 14.6, 20], [22, 14, 27], [12, 8.4, 25]], color: LILAC, thick: 1 },
      ],
    },
    {
      panels: [
        ...rim([[6, 5.2, -19.4], [31, 20.2, -14.6], [44.4, 27.6, -11.4], [44.4, 27.6, 1.6]], [-1.6, 2.8], 0.58, GOLD),
        ...gearMark(12.6, 11.4, -3.4, 8.4, 8, 0.58, GOLD, PURPLE),
        ...gearMark(35.6, 24, -3.6, 5, 8, 0.56, GOLD, PURPLE),
        ...tube(0, 6, -18, -12, 5.6, 5.6, GOLD),
        { points: [[2, 5, 25], [9, 8.4, 30], [6, 7, 37], [0.6, 4.6, 32]], color: GOLD, thick: 1 },
      ],
    },
  ],
  explorer: [
    {
      recolor: { [LEATHER]: DEEP_SKY, [FOREST]: SKY },
      panels: [
        { points: [[3.4, 4.6, 5], [16, 11.4, 6], [15, 10.8, 10.4], [3.2, 4.2, 13]], color: SKY, thick: 1 },
      ],
    },
    {
      tip: [50, 31, 9],
      panels: [
        { points: [[34, 21.6, -3], [52, 32.4, 4], [50, 31.4, 12], [34, 21.6, 7]], color: ICE, thick: 1.1 },
        { points: [[31, 19.6, 5], [45, 28, 14.6], [42, 26.4, 19], [28, 18, 12]], color: SKY, thick: 1.1 },
        { points: [[24, 15, 10], [34, 21, 21], [30, 19, 24.4], [19, 12.4, 12]], color: ICE, thick: 1 },
        { points: [[8, 6.8, 22], [18, 11.8, 33], [11, 8.4, 34], [5, 5.4, 28]], color: DEEP_SKY, thick: 1 },
        { points: [[5, 4.6, -27], [18, 12, -21], [18, 12.2, -16.4], [7, 5.8, -20]], color: SKY, thick: 1 },
      ],
    },
    {
      panels: [
        ...rim([[0.6, 0.8, -40], [8.6, 6.2, -23], [25.6, 16.6, -13], [38, 24.2, -2.4], [53.4, 33.4, 3]], [-2, 3], 0.62, GOLD),
        ...starMark(24, 18.4, 1.6, 8.6, 0.6, GOLD),
        ...dashes([40, 26.6, 5.4], [49, 32, 8.4], 2, 2, WHITE),
        { points: [[0.6, 6.8, -26], [2.8, 7.6, -15], [0.6, 7.4, 0]], color: GOLD, thick: 1 },
        { points: [[0.6, 4.4, 28], [5, 6.2, 36], [0.6, 4.6, 45]], color: GOLD, thick: 1 },
      ],
    },
  ],
};
