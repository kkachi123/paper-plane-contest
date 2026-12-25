import { look } from '../../config/look.js';
import { seeded } from '../../core/math.js';
import type { G } from './sprites.js';

/** 위에서 아래로 스치는 바람 줄기. 셀수록 줄기가 많아진다. */
export const drawWind = (g: G, time: number, power: number, w: number, h: number): void => {
  const c = look.wind;
  const span = h + c.length * 2;
  g.strokeStyle = c.color;
  g.lineWidth = c.width;
  g.lineCap = 'round';
  g.globalAlpha = c.alpha;
  g.beginPath();
  for (let i = 0; i < c.count * power; i++) {
    const y = ((seeded(i, 2) * span + time * c.speed * (0.7 + seeded(i, 3) * 0.6)) % span) - c.length;
    const x = seeded(i, 1) * w;
    g.moveTo(x, y);
    g.lineTo(x, y - c.length * (0.5 + seeded(i, 4) * 0.5));
  }
  g.stroke();
  g.globalAlpha = 1;
};
