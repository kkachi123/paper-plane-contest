import { noseCrown, tube } from './planeShapes.js';
const MINT = '#7fd8ae';
const MINT_DARK = '#4fb98a';
const PURPLE = '#a583e8';
const METAL = '#76859c';
/** 붙는 순서대로. 고른 비행기가 무엇이든 같은 부품이 붙는다. */
export const planeParts = [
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
        panels: noseCrown(8, 0.66),
    },
];
