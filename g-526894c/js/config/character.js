/** 캐릭터의 공통 색과 비율(머리 반지름 = 1). 옷차림은 crowd.ts의 Outfit이 정한다. */
export const character = {
    stripe: '#ffffff',
    shoe: '#ffffff',
    ink: '#22283a',
    mouth: '#b3273f',
    blush: 'rgba(255,110,120,.5)',
    podium: ['#ffffff', '#ff5d73', '#ffcf3f'],
    /** 테두리 굵기 */
    outline: 0.09,
    /** 손에 든 비행기의 크기 */
    heldPlane: 0.029,
    /** 손에서 얼마나 떨어져 들려 있는지와 기울기. 얼굴을 가리지 않게 바깥 위쪽으로 든다 */
    heldAt: { x: 0.34, y: -0.62, turn: 0.38 },
    /** 날개가 넓은 비행기일수록 바깥으로 더 뺀다: 이 폭을 넘는 만큼에 곱한다 */
    heldWide: { from: 23, x: 0.022, y: -0.02 },
    /** 살짝 내려다보는 각도 */
    viewTilt: 0.16,
};
