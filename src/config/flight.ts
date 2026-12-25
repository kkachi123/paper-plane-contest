/** 비행기 움직임 연출(던지기, 기울기, 진화, 추락)의 수치. */
export const flight = {
  /** 이 속도(px/s)로 끌면 최대로 기운다 */
  fullLeanSpeed: 380,
  leanEase: 9,
  launch: { fromRatio: 0.94, fromX: -52, scale: 2.1, lift: 40, roll: Math.PI * 2, overshoot: 2.2, boost: 2.4 },
  /** 던진 뒤 캐릭터가 화면 아래로 멀어지는 속도 */
  leaveSpeed: 260,
  leaveAccel: 900,
  /** 던지기 전에 캐릭터가 물러서는 거리(화면 높이 비율) */
  stepBack: 0.16,
  throwPoseSec: 0.3,
  evolvePopSec: 0.5,
  evolvePopScale: 0.55,
  crash: { roll: 11, scale: 0.55, smokeEverySec: 0.05, driftX: 26 },
} as const;
