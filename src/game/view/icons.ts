import type { Icon } from '../../core/ui/CanvasButton.js';

/** 일시정지: 막대 두 개. */
export const pauseIcon: Icon = (r, x, y, size, color) => {
  const w = size * 0.3;
  const h = size;
  for (const s of [-1, 1]) r.roundRect(x + s * size * 0.32 - w / 2, y - h / 2, w, h, w / 3, color);
};

const TEETH = 8;

/** 환경설정: 톱니바퀴. */
export const gearIcon: Icon = (r, x, y, size, color) => {
  const c = r.ctx;
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < TEETH; i++) {
    const at = (i / TEETH) * Math.PI * 2;
    const point = (turn: number, reach: number): void => c.lineTo(x + Math.cos(at + turn) * size * reach, y + Math.sin(at + turn) * size * reach);
    point(-0.3, 0.46);
    point(-0.17, 0.64);
    point(0.17, 0.64);
    point(0.3, 0.46);
  }
  c.closePath();
  c.moveTo(x + size * 0.21, y);
  c.arc(x, y, size * 0.21, 0, Math.PI * 2, true);
  c.fill('evenodd');
};
