/** 2D 무대의 색, 테두리, 그림자. 규칙과 무관한 "보이는 것"만 둔다. */
export const look = {
  maxDpr: 2,
  /** 적, 비행기, 캐릭터를 두르는 테두리 */
  ink: '#1d3557',
  outline: 2.6,
  /** 최근 maps곳 안에서 쓰지 않은 그림을 지운다. 한꺼번에 지우면 끊길 수 있어 한 프레임에 perFrame장씩 지운다 */
  spriteKeep: { maps: 2, perFrame: 4 },
  shakePx: 6,
  /** 맞는 순간 커지는 비율 */
  hitScale: { normal: 1.16, elite: 1.08, boss: 1.03 },
  /** 맞는 순간 하얗게 덮는 진하기. 계속 맞는 큰 적은 옅게 해서 생김새가 보이게 한다 */
  hitFlash: { normal: 1, elite: 0.55, boss: 0.28 },
  /** 언 적을 덮는 색 */
  chill: { color: '#8fdcff', alpha: 0.55 },
  /** 스치는 바람 줄기. 세기가 1이면 count만큼 나온다 */
  wind: { count: 18, speed: 620, length: 70, width: 2.4, alpha: 0.55, color: '#ffffff' },
  /** 빛줄기 탄의 생김새(px). 꼬리의 밝은 심은 폭의 비율 */
  shot: { body: { w: 4.4, h: 10 }, core: { w: 2.6, h: 7.4 }, halo: 15, haloAlpha: 0.75, tailWidth: 10, tailCore: 0.45, tailAlpha: 0.8 },
  /** 적의 탄. 머리 그림은 몬스터마다 다르고, 흰 띠와 빨간 띠(px)를 똑같이 둘러 위험하다는 것을 알린다. 크기는 탄 반지름의 비율 */
  hostileShot: { art: 1.25, white: 1.3, red: 2.4, halo: 2.7, tailWidth: 2 },
  /** 적이 쏘기 전에 모여드는 붉은 기운 */
  gather: { glow: 24, motes: 6, reach: 26, mote: 2.4, core: 5.5, drop: 0.4 },
  /** 돌진해 지나갈 자리를 알리는 붉은 띠. blink는 1초에 깜빡이는 횟수로, 눈이 부시지 않게 6번을 넘기지 않는다 */
  lane: {
    alpha: 0.2, edge: 2.5, edgeAlpha: 0.9,
    blink: { from: 2, to: 6, alpha: 0.16 },
    arrow: { size: 0.62, gap: 46, thick: 14, speed: 60, boost: 240, alpha: 0.75 },
    /** 출발하기 직전 몸을 떠는 폭(px)과 빠르기 */
    shiver: { px: 2.2, speed: 70 },
  },
  /** 레벨업과 최고 기록 때 주인공 둘레를 도는 종이비행기들. up, rx, ry, glow.size는 머리 반지름의 배수 */
  swarm: {
    model: 'dart', papers: ['#ffffff', '#ffd76a', '#8fd6b0', '#93cdf2', '#ff9fae', '#c9b2f2'],
    up: 1.7, rx: 3.5, ry: 0.95, speed: 1.7, scale: 0.36, depth: 0.28,
    glow: { color: '#ffd76a', size: 4, alpha: 0.4 },
  },
  /** 맞았을 때 붉어지는 가장자리. 시작과 끝은 화면 높이의 비율 */
  screen: { edgeFrom: 0.28, edgeTo: 0.62, edgeAlpha: 0.62 },
  /** 하늘에 뜬 물체의 그림자가 땅에 떨어지는 위치 */
  shadow: { x: 20, y: 34, scale: 0.8, alpha: 0.2, color: '#0d2a33' },
  /** 위에서 비스듬히 본 각도(pitch)와 크기 */
  plane: { scale: 1.1, pitch: 0.36, bankTurn: 0.28, bankRoll: 0.8, climbPitch: 0.3, poses: { rollStep: 0.02, pitchStep: 0.04, keep: 28 }, trail: 16, trailGap: 3.6, trailLook: { wide: 3, core: 1, plain: 0.6, strong: 0.95 }, ribbon: { length: 44, width: 4.2, gap: 5, spread: 12, wave: 6, waves: 7, speed: 9, drift: 16, points: 10 } },
  /** 아이템 풍선의 반지름과 번짐, 남은 시간 고리의 반지름·간격·굵기, 감싸는 막의 반지름, 깜빡이기 시작하는 남은 비율 */
  item: { r: 21, halo: 42, ring: 50, ringGap: 8, ringWidth: 3.6, bubble: 45, warn: 0.2 },
  /** 다른 아이들이 던진 비행기 */
  flock: { scale: 0.62, alpha: 0.92 },
  colors: {
    elite: '#ff2f45',
    orb: '#1fa8e8',
    orbCore: '#e9fbff',
    ring: '#ffffff',
    flame: '#ff9a2e',
    flameCore: '#fff2b0',
    /** 위험한 것에만 쓰는 색: 빨간 테두리는 무조건 피한다 */
    danger: '#f0143c',
  },
} as const;
