/** 2.5D 무대의 카메라, 땅, 그림자, 색. 규칙과 무관한 "보이는 것"만 둔다. */
export const look = {
  maxDpr: 2,
  /** 게임은 y=0 평면에서 벌어지고, 땅은 그 아래에 있다 */
  groundY: -130,
  waterY: -134,
  cloudY: -48,
  camera: { fov: 46, pitchDeg: 52, near: 10, far: 2600, follow: 0.12, shakePx: 7 },
  /** 땅을 만드는 앞뒤 범위와 격자 크기 */
  ahead: 1560,
  behind: 160,
  tallest: 130,
  halfW: 760,
  colW: 38,
  rowD: 34,
  clouds: 10,
  shadowShift: 46,
  maxProps: 700,
  maxGlow: 500,
  maxScrap: 260,
  maxShadow: 60,
  trail: 24,
  /** 적 테두리 두께(적 반지름 = 1 기준) */
  outlineWidth: 0.09,
  planeScale: 1.3,
  /** 탄이 판 밖으로 날아가며 옅어지는 거리 */
  shotMargin: { top: 320, side: 220 },
  colors: {
    elite: '#ff3b4e',
    orb: '#3fd0ff',
    orbCore: '#c9f4ff',
    ring: '#ffffff',
    outline: '#1d3557',
    shadow: '#0d2a33',
    flame: '#ff9a2e',
    flameCore: '#fff2b0',
  },
} as const;
