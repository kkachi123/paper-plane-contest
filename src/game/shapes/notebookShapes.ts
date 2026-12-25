import type { Vec2 } from '../../core/math.js';
import type { ShapeDrawer, ShapeRegistry } from './ShapeRegistry.js';

/** 시드로 0~1 난수를 만든다(같은 시드면 항상 같은 값). */
const seeded = (seed: number, i: number): number => {
  const s = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const paperPlane: ShapeDrawer = (r, x, y, size, t, s) => {
  const nose = { x, y: y - size * 1.4 };
  const left = { x: x - size * 1.05, y: y + size };
  const notch = { x, y: y + size * 0.45 };
  const right = { x: x + size * 1.05, y: y + size };
  r.polygon([nose, left, notch, right], s.flash ? t.red : t.white, t.ink, 2);
  r.line(nose.x, nose.y, notch.x, notch.y + 2, t.ink, 1.5);
};

const crumpledBall: ShapeDrawer = (r, x, y, size, t, s) => {
  const points: Vec2[] = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 0.8 + seeded(s.seed, i) * 0.3;
    points.push({ x: x + Math.cos(a) * size * k, y: y + Math.sin(a) * size * k });
  }
  r.polygon(points, s.flash ? t.white : '#efeadb', t.pencilDark, 2);
  const a = points[1];
  const b = points[5];
  const c = points[7];
  r.line(a.x * 0.6 + x * 0.4, a.y * 0.6 + y * 0.4, x, y, t.pencil, 1.2);
  r.line(x, y, b.x * 0.6 + x * 0.4, b.y * 0.6 + y * 0.4, t.pencil, 1.2);
  r.line(x, y, c.x * 0.5 + x * 0.5, c.y * 0.5 + y * 0.5, t.pencil, 1.2);
};

const inkDot: ShapeDrawer = (r, x, y, size, t) => {
  r.circle(x, y, size, t.ink);
};

/** 공책 테마의 모양들을 등록한다. 새 모양은 함수를 만들고 여기 한 줄 추가. */
export const registerNotebookShapes = (shapes: ShapeRegistry): void => {
  shapes.register('paperPlane', paperPlane).register('crumpledBall', crumpledBall).register('inkDot', inkDot);
};
