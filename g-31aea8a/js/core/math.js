export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const circlesOverlap = (ax, ay, ar, bx, by, br) => {
    const dx = ax - bx;
    const dy = ay - by;
    const r = ar + br;
    return dx * dx + dy * dy <= r * r;
};
export const pointInRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
/** 차례(0부터)에 맞는 값 */
export const grown = ({ table, beyond, cap = Infinity }, turn) => {
    const last = table.length - 1;
    return Math.min(cap, table[Math.min(turn, last)] * beyond ** Math.max(0, turn - last));
};
/** 시드로 0~1 난수를 만든다(같은 시드면 항상 같은 값). */
export const seeded = (seed, i) => {
    const s = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
    return s - Math.floor(s);
};
