const need = (params, key) => {
    const v = params[key];
    if (v === undefined)
        throw new Error(`Missing formation param '${key}'`);
    return v;
};
const each = (n, at) => Array.from({ length: n }, (_, i) => at(i));
/** 떼의 배치 방식. 새 방식은 여기에 함수 하나를 더한다. */
export const formations = {
    /** 앞장선 하나 뒤로 양쪽이 벌어지는 V자 */
    vee: (n, p) => each(n, (i) => {
        const back = Math.ceil(i / 2);
        return { x: (i % 2 ? -1 : 1) * back * need(p, 'gapX'), y: -back * need(p, 'gapY') };
    }),
    /** perRow마리씩 나란히 선 줄. 1이면 한 줄로 길게 선다 */
    rows: (n, p) => each(n, (i) => {
        const per = need(p, 'perRow');
        const row = Math.floor(i / per);
        const inRow = Math.min(per, n - row * per);
        return { x: ((i % per) - (inRow - 1) / 2) * need(p, 'gapX'), y: -row * need(p, 'gapY') };
    }),
    /** 둥근 고리 */
    ring: (n, p) => {
        const r = (n * need(p, 'gap')) / (Math.PI * 2);
        return each(n, (i) => {
            const a = (i / n) * Math.PI * 2;
            return { x: Math.sin(a) * r, y: Math.cos(a) * r - r };
        });
    },
};
export const formationOf = (kind) => {
    const found = formations[kind];
    if (!found)
        throw new Error(`Unknown formation: '${kind}'`);
    return found;
};
