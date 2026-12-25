/** 2D 무대의 색, 테두리, 그림자. 규칙과 무관한 "보이는 것"만 둔다. */
export const look = {
  maxDpr: 2,
  /** 적, 비행기, 캐릭터를 두르는 테두리 */
  ink: '#1d3557',
  outline: 2.6,
  shakePx: 6,
  /** 돌진 경고 느낌표 */
  alert: { size: 46, gap: 6 },
  /** 하늘에 뜬 물체의 그림자가 땅에 떨어지는 위치 */
  shadow: { x: 20, y: 34, scale: 0.8, alpha: 0.2, color: '#0d2a33' },
  /** 위에서 비스듬히 본 각도(pitch)와 크기 */
  plane: { scale: 1.1, pitch: 0.36, bankTurn: 0.28, bankRoll: 0.8, climbPitch: 0.3, trail: 16, trailGap: 3.6 },
  /** 다른 아이들이 던진 비행기 */
  flock: { scale: 0.62, alpha: 0.92 },
  colors: {
    elite: '#ff2f45',
    orb: '#1fa8e8',
    orbCore: '#e9fbff',
    ring: '#ffffff',
    flame: '#ff9a2e',
    flameCore: '#fff2b0',
    /** 적이 쏜 탄은 모두 같은 생김새다: 빨간 동그라미는 무조건 피한다 */
    danger: '#f0143c',
    dangerCore: '#ffffff',
  },
} as const;
