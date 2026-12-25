export type P3 = readonly [number, number, number];

/** 접힌 종이 한 장. 오른쪽 절반만 적으면 왼쪽은 대칭으로 만든다. */
export interface PanelDef {
  points: P3[];
  color: string;
  /** 종이 두께(여러 겹 접힌 곳일수록 두껍다) */
  thick: number;
}

export interface PlaneDef {
  id: string;
  panels: PanelDef[];
  /** 비행운이 시작되는 날개 끝 */
  tip: P3;
  /** 불꽃이 나오는 곳(오른쪽만 적는다) */
  flames?: P3[];
}

const WHITE = '#ffffff';
const FOLD = '#eef4fb';
const BODY = '#cfdeee';
const RED = '#ff5d73';
const NAVY = '#2f5d9b';
const ROCKET = '#f2f4f7';
const METAL = '#76859c';
const TAPE = '#d9c48a';
const GOLD = '#ffcb3d';
const GOLD_LIGHT = '#ffe89a';
const GOLD_DARK = '#d9962a';
const CROWN = '#ffb000';

/** 육각 통(로켓 몸통, 머리, 노즐)을 종이 여섯 장으로 만든다. */
const tube = (x: number, y: number, z0: number, z1: number, r0: number, r1: number, color: string): PanelDef[] =>
  Array.from({ length: 6 }, (_, i) => {
    const at = (k: number, r: number, z: number): P3 => {
      const a = (k / 6) * Math.PI * 2;
      return [x + Math.cos(a) * r, y + Math.sin(a) * r, z];
    };
    return { points: [at(i, r0, z0), at(i + 1, r0, z0), at(i + 1, r1, z1), at(i, r1, z1)], color, thick: 0.5 };
  });

const jetPanels: PanelDef[] = [
  { points: [[0.6, 0, -42], [4, 3.6, 20], [0.6, -10, 20]], color: BODY, thick: 1 },
  { points: [[0.6, 0, -42], [7, 5, -10], [27, 16, 12], [27, 16, 18], [15, 9.9, 15], [4, 3.6, 20]], color: WHITE, thick: 1.4 },
  { points: [[0.8, 1.8, -39], [6, 6.2, -9], [9.5, 8.4, 5], [3.4, 5.4, 10]], color: FOLD, thick: 2.2 },
  { points: [[8, 6.5, 4], [8.6, 6.7, 19], [13.5, 22.4, 24], [13, 21.2, 17]], color: RED, thick: 1.1 },
  { points: [[21, 13.6, 5.6], [27, 17, 12], [27, 17, 18], [21, 13.6, 16.4]], color: RED, thick: 0.6 },
];

export const planes: PlaneDef[] = [
  {
    id: 'dart',
    tip: [23, 17.6, 21],
    panels: [
      { points: [[0.6, 0, -38], [3.4, 3, 21], [0.6, -14, 21]], color: BODY, thick: 1 },
      { points: [[0.6, 0, -38], [23, 15.6, 21], [3.4, 3, 21]], color: WHITE, thick: 1.2 },
      { points: [[0.8, 1.6, -36], [13.5, 10.8, -1], [3.2, 4.6, 9]], color: FOLD, thick: 1.8 },
      { points: [[14.6, 10.4, 0], [23, 15.6, 21], [26, 25.6, 23]], color: RED, thick: 1 },
      { points: [[12, 9.2, 14.5], [20.4, 14.6, 14.5], [23, 16.6, 21], [11.6, 9.4, 21]], color: RED, thick: 0.6 },
    ],
  },
  {
    id: 'glider',
    tip: [33, 22, 15],
    panels: [
      { points: [[0.6, 0, -25], [3, 3, 18], [0.6, -11, 18], [0.6, -8, -20]], color: BODY, thick: 1 },
      { points: [[0.6, 1, -26], [9, 5.5, -25], [33, 20, 2], [33, 20, 14], [3, 3, 18]], color: WHITE, thick: 1.2 },
      { points: [[0.8, 4.8, -26], [9, 8.9, -25.4], [33, 23.2, 1.6], [30, 21.8, 5], [8, 8.7, -13], [0.8, 5.2, -13]], color: FOLD, thick: 2.4 },
      { points: [[33, 20, 1], [33, 20, 14], [36.5, 31.2, 17], [36.5, 31.2, 9]], color: NAVY, thick: 1 },
      { points: [[13, 9, 8], [28, 18.1, 6.6], [28, 18.2, 10.4], [13, 9.2, 12.2]], color: NAVY, thick: 0.6 },
    ],
  },
  {
    id: 'jet',
    tip: [27, 17, 18],
    panels: jetPanels,
  },
  {
    // 제트형에 테이프로 로켓을 감았다
    id: 'rocket',
    tip: [27, 17, 18],
    flames: [[11, 11, 27]],
    panels: [
      ...jetPanels,
      ...tube(11, 11, -12, 24, 4.6, 4.6, ROCKET),
      ...tube(11, 11, -21, -12, 0.6, 4.6, RED),
      ...tube(11, 11, 24, 27, 4.6, 5.6, METAL),
      { points: [[5.4, 16.3, -4], [16.6, 16.3, -4], [16.6, 16.3, 1], [5.4, 16.3, 1]], color: TAPE, thick: 0.8 },
      { points: [[5.4, 16.3, 11], [16.6, 16.3, 11], [16.6, 16.3, 16], [5.4, 16.3, 16]], color: TAPE, thick: 0.8 },
    ],
  },
  {
    // 금박 종이에 왕관. 뇌절의 끝
    id: 'champion',
    tip: [34, 24, 18],
    flames: [[9, 6, 24]],
    panels: [
      { points: [[0.6, 0, -44], [4, 3.6, 22], [0.6, -13, 22]], color: GOLD_DARK, thick: 1 },
      { points: [[0.6, 0, -44], [9, 6, -16], [34, 21, 6], [34, 21, 18], [18, 11, 14], [4, 3.6, 22]], color: GOLD, thick: 1.4 },
      { points: [[0.8, 2.4, -41], [8, 8, -15], [24, 17.4, -1], [12, 10.4, 4], [3.4, 6, 8]], color: GOLD_LIGHT, thick: 2.2 },
      { points: [[34, 21, 5], [34, 21, 18], [39, 36, 24], [38, 33, 15]], color: RED, thick: 1.1 },
      { points: [[20, 13.6, 3], [30, 19.4, 7], [30, 19.6, 11], [20, 13.8, 9]], color: RED, thick: 0.6 },
      ...tube(9, 6, 6, 23, 3.4, 4.4, METAL),
      { points: [[0, 6, -7], [7, 7, -4], [8.5, 21, -5], [4.6, 13, -6.6], [0, 24, -8]], color: CROWN, thick: 1.4 },
      { points: [[7, 7, -4], [7, 7, 6], [8.5, 21, 7], [7.6, 13, 1], [8.5, 21, -5]], color: CROWN, thick: 1.4 },
      { points: [[0, 6, 9], [7, 7, 6], [8.5, 21, 7], [4.6, 13, 8.6], [0, 24, 10]], color: CROWN, thick: 1.4 },
    ],
  },
];
