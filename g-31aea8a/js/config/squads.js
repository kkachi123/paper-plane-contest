const straight = { move: 'straightDown', moveParams: {} };
/** 적 떼: 빨리 날수록 많은 적이 무리를 지어 나온다. 기세가 없으면 나오지 않는다. */
export const squads = {
    size: { min: 5, max: 10 },
    extra: 3,
    maxAlive: 30,
    speedMul: { min: 1.2, max: 2.4 },
    edge: 12,
    praiseEverySec: 8,
    shapes: [
        { id: 'vee', kind: 'vee', weight: 1, params: { gapX: 23, gapY: 26 }, drill: straight },
        { id: 'rows', kind: 'rows', weight: 1, params: { perRow: 5, gapX: 40, gapY: 42 }, drill: straight },
        { id: 'snake', kind: 'rows', weight: 1, params: { perRow: 1, gapX: 0, gapY: 34 }, drill: { move: 'winding', moveParams: { sway: 62, wave: 210 } } },
        { id: 'ring', kind: 'ring', weight: 1, params: { gap: 38 }, drill: straight },
    ],
};
