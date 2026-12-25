/** 날씨의 생김새. 비와 눈은 탄보다 훨씬 옅고 가늘게 둔다. */
export const weather = {
  /** drift는 나는 속도를 따라 흐르는 비율, wind는 옆으로 흐르는 속도(px/s) */
  cloudShadow: { count: 3, color: '#7a5a2e', alpha: 0.13, drift: 0.8, wind: 9 },
  pollen: { count: 22, size: 4.2, alpha: 0.85, drift: 0.7, wind: 16, colors: ['#ffffff', '#ffc4d4', '#fff0a6'] },
  moonlight: { color: '#fff3c4', moon: 230, moonAlpha: 0.5, beams: 3, width: 46, slant: 0.42, alpha: 0.2 },
  firefly: { count: 16, color: '#d9ff7a', core: '#fbffe0', glow: 13, size: 1.8, alpha: 0.75 },
  gloom: { color: '#2c4563', alpha: 0.34 },
  /** lean은 세로 1px마다 옆으로 눕는 정도 */
  rain: { count: 90, color: '#eaf6ff', alpha: 0.42, width: 1.3, length: 22, speed: 760, lean: 0.36 },
  snow: { count: 80, color: '#ffffff', alpha: 0.75, size: 2.4, speed: 62, wind: 12 },
  milkyWay: { colors: ['#8f8be0', '#b79be8', '#7fa8ea'], glow: 64, gap: 48, spread: 46, alpha: 0.62, dust: '#ffffff', dustGap: 7 },
  twinkle: { count: 46, color: '#ffffff', size: 1.3 },
} as const;
