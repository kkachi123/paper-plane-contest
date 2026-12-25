import { flatCrown, tube, type P3, type PanelDef } from './planeShapes.js';

/** 부품이 붙는 자리. 비행기마다 어디인지 따로 적는다(planes.ts의 mounts). */
export type MountId = 'wing' | 'tail' | 'rocket' | 'crown';

/** 레벨이 오르면 덧붙는 부품 하나. 좌표는 붙는 자리에서 잰다. */
export interface PlanePartDef {
  id: string;
  mount: MountId;
  panels: PanelDef[];
  /** 불꽃이 나오는 곳 */
  flames?: P3[];
  /** 뒤로 펄럭이는 리본의 색들 */
  ribbons?: string[];
}

const MINT = '#7fd8ae';
const MINT_DARK = '#4fb98a';
const PURPLE = '#a583e8';
const METAL = '#76859c';

/** 붙는 순서대로. 고른 비행기가 무엇이든 같은 부품이 붙는다. */
export const planeParts: PlanePartDef[] = [
  {
    id: 'wingPaper',
    mount: 'wing',
    panels: [
      { points: [[-13, -7, -15], [9, 6, -3], [12, 7.4, 7], [-10, -5.4, 0]], color: MINT, thick: 1.4 },
      { points: [[-11, -4.6, 1], [11, 7.6, 8], [8, 6, 13], [-9, -4.6, 6]], color: MINT_DARK, thick: 1.1 },
    ],
  },
  { id: 'ribbon', mount: 'tail', panels: [], ribbons: ['#ff7fa3', '#ffd23f'] },
  {
    id: 'tapeRocket',
    mount: 'rocket',
    flames: [[0, 0, 15]],
    panels: [...tube(0, 0, -13, 12, 4.2, 4.2, PURPLE), ...tube(0, 0, -21, -13, 0.6, 4.2, '#ffffff'), ...tube(0, 0, 12, 15, 4.2, 5.2, METAL)],
  },
  {
    id: 'crown',
    mount: 'crown',
    panels: flatCrown(3, 0, 0.74),
  },
];
