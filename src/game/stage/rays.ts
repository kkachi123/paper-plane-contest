import { look } from '../../config/look.js';
import { fading, TAU, type G } from './sprites.js';

/** 주인공 뒤에서 천천히 도는 빛살. */
export const drawRays = (g: G, x: number, y: number, r: number, color: string, power: number, time: number): void => {
  const c = look.rays;
  const glow = g.createRadialGradient(x, y, 0, x, y, r);
  glow.addColorStop(0, color);
  glow.addColorStop(1, fading(color));
  g.globalAlpha = c.alpha * power;
  g.fillStyle = glow;
  g.beginPath();
  for (let i = 0; i < c.count; i++) {
    const a = (i / c.count) * TAU + time * c.turn;
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a - c.half) * r, y + Math.sin(a - c.half) * r);
    g.lineTo(x + Math.cos(a + c.half) * r, y + Math.sin(a + c.half) * r);
  }
  g.fill();
  g.globalAlpha = 1;
};
