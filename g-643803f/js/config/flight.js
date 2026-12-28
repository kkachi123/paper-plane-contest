/** 비행기 움직임 연출(던지기, 기울기, 진화, 추락)의 수치. */
export const flight = {
    /** 이 속도(px/s)로 끌면 최대로 기운다 */
    fullLeanSpeed: 380,
    leanEase: 9,
    /** 손을 떠나 rise만큼 치솟았다가 제자리로. grow는 가장 높을 때 커 보이는 정도, boost는 던진 직후의 속도 배율 */
    launch: { rise: 210, grow: 0.7, roll: Math.PI * 2, boost: 4 },
    /** 쏠 때 뒤로 밀리는 폭(px)과 돌아오는 빠르기(px/s) */
    recoil: { px: 3, back: 30 },
    /** 기세가 오른 순간 앞으로 치고 나갔다 돌아오는 폭(px), 시간, 길어지는 정도 */
    thrust: { px: 16, sec: 0.5, grow: 0.16 },
    /** 맞아서 주춤할 때 뒤로 밀렸다 돌아오는 폭(px), 시간, 좌우로 덜컥이는 폭과 빠르기 */
    stall: { px: 20, sec: 0.55, shake: 5, shakeSpeed: 34 },
    evolvePopSec: 0.8,
    evolvePopScale: 0.55,
    crash: { roll: 11, scale: 0.55, smokeEverySec: 0.05, driftX: 26 },
};
