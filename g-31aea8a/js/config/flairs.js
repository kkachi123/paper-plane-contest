/** 로켓 돌진을 하는 동안 고른 비행기의 겉모습 위에 덮는 것 */
export const boostFlair = { flame: { scale: 4.2, color: '#ff8a1f', core: '#fff2b0' }, trail: { width: 5, long: 3, color: '#ffb13d' }, glow: '#ffb13d' };
/** 조각이 흩날리는 범위와 빠르기(px, px/s) */
export const dust = { behind: 16, spreadX: 34, driftX: 50, speed: 150, sec: 0.75 };
/** 은은한 빛의 반지름(px), 세기, 숨 쉬는 빠르기 */
export const glow = { r: 66, alpha: 0.55, breath: 0.14, speed: 3 };
/** 능력을 키운 순간의 연출. 달아오르는 시간, 빛이 걷히는 시간, 제 크기로 돌아오는 시간(초) */
export const raise = { chargeSec: 0.2, fadeSec: 0.35, settleSec: 0.55, squeeze: 0.16, grow: 0.38, starGrow: 1.3, ring: 70, stars: 14, starSize: 8, speed: 330, grandMul: 1.7, colors: ['#ffe07a', '#ffffff', '#ffc62e'] };
/** 폭발에 덧붙는 불꽃과 연기의 색 */
export const ember = { fire: ['#ff9a2e', '#ffd23f', '#ff5a1f'], smoke: '#5b6474', size: 15, sec: 0.6 };
