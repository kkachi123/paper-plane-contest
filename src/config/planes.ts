import type { MountId } from './planeParts.js';
import { planeTiers, type PlaneTierDef } from './planeTiers.js';
import { starMark, tube, type P3, type PanelDef } from './planeShapes.js';

export interface PlaneDef {
  id: string;
  panels: PanelDef[];
  /** 비행운이 시작되는 날개 끝 */
  tip: P3;
  /** 불꽃이 나오는 곳(오른쪽만 적는다) */
  flames?: P3[];
  /** 평소에는 꺼져 있다가 능력을 키우면 불꽃이 나오는 곳 */
  nozzles?: P3[];
  /** 덧붙는 부품의 자리 */
  mounts: Record<MountId, P3>;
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
const FLAME = '#ff9a3c';
const AMBER = '#ffcf4a';

const jetPanels: PanelDef[] = [
  { points: [[0.6, 0, -42], [4, 3.6, 20], [0.6, -10, 20]], color: BODY, thick: 1 },
  { points: [[0.6, 0, -42], [7, 5, -10], [27, 16, 12], [27, 16, 18], [15, 9.9, 15], [4, 3.6, 20]], color: WHITE, thick: 1.4 },
  { points: [[0.8, 1.8, -39], [6, 6.2, -9], [9.5, 8.4, 5], [3.4, 5.4, 10]], color: FOLD, thick: 2.2 },
  { points: [[8, 6.5, 4], [8.6, 6.7, 19], [13.5, 22.4, 24], [13, 21.2, 17]], color: RED, thick: 1.1 },
  { points: [[21, 13.6, 5.6], [27, 17, 12], [27, 17, 18], [21, 13.6, 16.4]], color: RED, thick: 0.6 },
];

const basePlanes: PlaneDef[] = [
  {
    id: 'dart',
    tip: [23, 17.6, 21],
    nozzles: [[3, 2, 20]],
    mounts: { wing: [21, 14.6, 16], tail: [0, 2, 20], rocket: [13, 13, 13], crown: [0, 3, -15] },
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
    nozzles: [[3, 2, 17]],
    mounts: { wing: [30, 19.6, 6], tail: [0, 2, 17], rocket: [16, 15, 4], crown: [0, 6, -18] },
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
    nozzles: [[2.6, 2, 19]],
    mounts: { wing: [27, 17.4, 14], tail: [0, 3, 19], rocket: [14, 13, 13], crown: [0, 3, -13] },
    panels: jetPanels,
  },
  {
    // 제트형에 테이프로 로켓을 감았다
    id: 'rocket',
    tip: [27, 17, 18],
    mounts: { wing: [27, 17.4, 14], tail: [0, 3, 19], rocket: [21, 19, 14], crown: [0, 3, -22] },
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
    // 깃털처럼 갈라진 날개와 세 갈래 꼬리
    id: 'phoenix',
    tip: [35, 25, 24],
    nozzles: [[3, 2, 30]],
    mounts: { wing: [30, 20, 12], tail: [0, 3, 30], rocket: [17, 14, 10], crown: [0, 3, -20] },
    panels: [
      { points: [[0.6, 0, -38], [3.6, 3.2, 18], [0.6, -11, 18]], color: BODY, thick: 1 },
      { points: [[0.6, 0, -38], [8, 5.4, -14], [22, 13.6, -8], [24, 15, 6], [3.6, 3.2, 18]], color: WHITE, thick: 1.4 },
      { points: [[0.8, 1.8, -36], [7, 6.2, -13], [15, 10.6, -8], [3.4, 5.4, 6]], color: FOLD, thick: 2 },
      { points: [[20, 12.6, -9], [39, 26, -4], [35, 23.4, 4], [22, 14, 0]], color: FLAME, thick: 1.1 },
      { points: [[20, 12.8, -2], [37, 25, 9], [32, 21.6, 15], [18, 11.8, 6]], color: AMBER, thick: 1.1 },
      { points: [[15, 10, 3], [28, 19, 19], [22, 15, 23], [9, 6.8, 11]], color: FLAME, thick: 1.1 },
      { points: [[2, 3, 14], [14, 9.4, 30], [8, 6.4, 32], [0.6, 3, 22]], color: AMBER, thick: 1 },
      { points: [[0.6, 3.6, 14], [4, 4.8, 27], [0.6, 4, 36]], color: FLAME, thick: 1 },
    ],
  },
  {
    // 금박 종이로 접은 우승기: 앞날개, 깃처럼 겹친 날개 끝, 양 날개의 별
    id: 'champion',
    tip: [34, 24, 18],
    mounts: { wing: [33, 22, 12], tail: [0, 3, 21], rocket: [20, 18, 14], crown: [0, 3, -25] },
    flames: [[8, 5.4, 24]],
    panels: [
      { points: [[0.6, 0, -44], [4, 3.6, 22], [0.6, -13, 22]], color: GOLD_DARK, thick: 1 },
      { points: [[0.6, 0, -44], [9, 6, -16], [34, 21, 6], [34, 21, 18], [18, 11, 14], [4, 3.6, 22]], color: GOLD, thick: 1.4 },
      { points: [[0.8, 2.4, -41], [8, 8, -15], [24, 17.4, -1], [12, 10.4, 4], [3.4, 6, 8]], color: GOLD_LIGHT, thick: 2.2 },
      { points: [[34, 21, 5], [34, 21, 18], [39, 36, 24], [38, 33, 15]], color: RED, thick: 1.1 },
      { points: [[4, 3.6, -23], [21, 13.6, -11], [21, 13.6, -6], [6, 5, -13]], color: RED, thick: 1 },
      { points: [[12, 8.2, 13], [33, 20.6, 14], [31, 19.4, 21], [14, 9.4, 18]], color: WHITE, thick: 0.9 },
      { points: [[11, 8.6, 17], [27, 18, 18.6], [24, 16.4, 25], [12, 9.2, 22]], color: RED, thick: 0.9 },
      ...starMark(23.5, 17, 5, 7, 0.6, WHITE),
      ...tube(8, 5.4, 9, 23, 3, 4, METAL),
    ],
  },
];

/** 앞 단계의 비행기에 다음 단계의 모습을 덧입힌다. */
const dress = (p: PlaneDef, id: string, { recolor = {}, panels, tip = p.tip, flames = [] }: PlaneTierDef): PlaneDef => ({
  ...p, id, tip,
  flames: [...(p.flames ?? []), ...flames],
  panels: [...p.panels.map((q) => ({ ...q, color: recolor[q.color] ?? q.color })), ...panels],
});

const tierId = (id: string, tier: number): string => (tier === 0 ? id : `${id}:${tier}`);

/** 모든 비행기와, 능력을 키운 단계마다의 모습. */
export const planes: readonly PlaneDef[] = basePlanes.flatMap((base) => {
  const all = [base];
  planeTiers[base.id]?.forEach((tier, i) => all.push(dress(all[i], tierId(base.id, i + 1), tier)));
  return all;
});

/** 능력이 tier단계인 비행기의 모형 id. 단계마다의 모습이 없는 비행기는 처음 모습 그대로다. */
export const modelAt = (id: string, tier: number): string => tierId(id, Math.min(tier, planeTiers[id]?.length ?? 0));
