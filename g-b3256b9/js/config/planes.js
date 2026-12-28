import { planeTiers } from './planeTiers.js';
import { dashes, gearMark, starMark, tube } from './planeShapes.js';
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
const SIGHT = '#3d4a66';
const COPPER = '#c9743a';
const BRASS = '#f0b93c';
const TEAL = '#35a79f';
const MAP = '#efdcab';
const MAP_LIGHT = '#fbf0cf';
const LEATHER = '#8f5a30';
const FOREST = '#3f9e6b';
const ROUTE = '#e0703a';
const jetPanels = [
    { points: [[0.6, 0, -42], [4, 3.6, 20], [0.6, -10, 20]], color: BODY, thick: 1 },
    { points: [[0.6, 0, -42], [7, 5, -10], [27, 16, 12], [27, 16, 18], [15, 9.9, 15], [4, 3.6, 20]], color: WHITE, thick: 1.4 },
    { points: [[0.8, 1.8, -39], [6, 6.2, -9], [9.5, 8.4, 5], [3.4, 5.4, 10]], color: FOLD, thick: 2.2 },
    { points: [[8, 6.5, 4], [8.6, 6.7, 19], [13.5, 22.4, 24], [13, 21.2, 17]], color: RED, thick: 1.1 },
    { points: [[21, 13.6, 5.6], [27, 17, 12], [27, 17, 18], [21, 13.6, 16.4]], color: RED, thick: 0.6 },
];
const basePlanes = [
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
    {
        // 긴 총열과 조준경을 얹은 날씬한 저격수
        id: 'marksman',
        tip: [27, 17, 22],
        nozzles: [[3, 2, 23]],
        mounts: { wing: [25, 16.4, 17], tail: [0, 3, 22], rocket: [14, 13, 14], crown: [0, 3, -15] },
        panels: [
            ...tube(0, 2.4, -44, -22, 1.9, 2.3, SIGHT),
            ...tube(0, 2.4, -47, -42.6, 3.1, 3.1, AMBER),
            { points: [[0.6, 0, -27], [3.6, 3.2, 22], [0.6, -11, 22]], color: BODY, thick: 1 },
            { points: [[0.6, 0, -28], [5, 4, -12], [26, 16.4, 14], [27, 17, 22], [4, 3.2, 17]], color: WHITE, thick: 1.4 },
            { points: [[0.8, 1.8, -25], [5, 5.6, -11], [14, 10.6, 0], [3.4, 5.4, 9]], color: FOLD, thick: 2 },
            { points: [[19, 12.8, 5], [26, 17.2, 14], [27, 17.8, 22], [20, 13.4, 19.6]], color: AMBER, thick: 0.8 },
            { points: [[2.4, 3, -20], [14, 9.4, -13], [14, 9.4, -8.5], [4, 4, -12]], color: SIGHT, thick: 1 },
            { points: [[5, 4.6, 11], [12, 15, 24], [11.4, 14, 30], [4.6, 4.6, 22]], color: SIGHT, thick: 1 },
            ...tube(0, 9.4, -9, 5, 3, 3, SIGHT),
            ...tube(0, 9.4, -11, -8.6, 3.8, 3.8, AMBER),
        ],
    },
    {
        // 구리판과 톱니바퀴, 프로펠러를 테이프로 붙인 발명품
        id: 'inventor',
        tip: [31, 19, 3],
        nozzles: [[3, 2, 26]],
        mounts: { wing: [28, 18, -3], tail: [0, 3, 26], rocket: [14, 13, 4], crown: [0, 5, -20] },
        panels: [
            { points: [[1.6, 4.6, -35], [17, 9.6, -36.4], [17.6, 9.8, -32.6], [1.6, 4.6, -31.4]], color: BRASS, thick: 0.8 },
            ...tube(0, 3, -36, -16, 2.6, 5.4, COPPER),
            { points: [[0.6, 0, -20], [4, 3, 24], [0.6, -11, 24], [0.6, -9, -16]], color: BODY, thick: 1 },
            { points: [[0.6, 1, -20], [6, 4.8, -18], [31, 19.6, -13], [31, 19.6, 3], [5, 4.4, 8], [3, 3, 24], [0.6, 1.6, 26]], color: WHITE, thick: 1.4 },
            { points: [[6, 5.6, -18.4], [31, 20.4, -13.4], [31, 20.4, -8.6], [6, 5.8, -11.6]], color: FOLD, thick: 1.8 },
            { points: [[26, 17.6, -14], [32.6, 21.2, -13], [32.6, 21.2, 4], [26, 17.6, 4.4]], color: TEAL, thick: 1 },
            { points: [[1, 3.6, 13], [14, 9.4, 17], [14, 9.4, 25], [1, 3.6, 27]], color: TEAL, thick: 1 },
            { points: [[6, 6.4, 1.6], [12, 9.8, 0.6], [12.6, 10.2, 5], [6.4, 6.6, 6]], color: TAPE, thick: 0.5 },
            ...gearMark(17.5, 13.4, -4.2, 6.6, 8, 0.58, COPPER, BRASS),
        ],
    },
    {
        // 보물 지도로 접은 넓은 날개. 길을 따라가면 나침반이 있다
        id: 'explorer',
        tip: [36, 23, 7],
        nozzles: [[3, 2, 22]],
        mounts: { wing: [31, 20.4, 4], tail: [0, 3, 22], rocket: [15, 14, 6], crown: [0, 4, -20] },
        panels: [
            { points: [[0.6, 0, -36], [3, 3, 20], [0.6, -11, 20]], color: BODY, thick: 1 },
            { points: [[1, 3.4, 13], [10, 7.6, 27], [4.6, 5.4, 26], [0.6, 3.4, 34]], color: FOREST, thick: 1 },
            { points: [[0.6, 0, -36], [8, 5.6, -21], [25, 16, -11], [37, 23.4, 1], [34, 21.6, 12], [18, 11.8, 12], [3, 3, 20]], color: MAP, thick: 1.4 },
            { points: [[0.8, 1.8, -33], [7.6, 6.8, -19], [18, 12.8, -12.6], [12, 9.8, -3], [3.4, 5.6, 4]], color: MAP_LIGHT, thick: 2 },
            { points: [[0.6, 0.6, -38], [5.6, 4.4, -26], [4.6, 4.6, -21], [0.8, 2.6, -25]], color: LEATHER, thick: 1.6 },
            { points: [[25, 16.8, -11], [37, 24.2, 1], [34.6, 23, 3.4], [23.4, 16, -7.4]], color: LEATHER, thick: 0.8 },
            ...dashes([5.4, 6, 11.4], [16.4, 12, 1], 3, 1.9, ROUTE),
            ...gearMark(24, 17, 1.6, 5.6, 1, 0.6, LEATHER, LEATHER).slice(1),
            ...starMark(24, 17.6, 1.6, 6.2, 0.6, FOREST),
        ],
    },
];
/** 앞 단계의 비행기에 다음 단계의 모습을 덧입힌다. */
const dress = (p, id, { recolor = {}, panels, tip = p.tip, flames = [] }) => ({
    ...p, id, tip,
    flames: [...(p.flames ?? []), ...flames],
    panels: [...p.panels.map((q) => ({ ...q, color: recolor[q.color] ?? q.color })), ...panels],
});
const tierId = (id, tier) => (tier === 0 ? id : `${id}:${tier}`);
/** 모든 비행기와, 능력을 키운 단계마다의 모습. */
export const planes = basePlanes.flatMap((base) => {
    const all = [base];
    planeTiers[base.id]?.forEach((tier, i) => all.push(dress(all[i], tierId(base.id, i + 1), tier)));
    return all;
});
/** 능력이 tier단계인 비행기의 모형 id. 단계마다의 모습이 없는 비행기는 처음 모습 그대로다. */
export const modelAt = (id, tier) => tierId(id, Math.min(tier, planeTiers[id]?.length ?? 0));
