import type { Vec2 } from '../../core/math.js';
import type { ShapeDrawer, ShapeRegistry } from './ShapeRegistry.js';

/** 시드로 0~1 난수를 만든다(같은 시드면 항상 같은 값). */
const seeded = (seed: number, i: number): number => {
  const s = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** 점들을 (x, y) 기준으로 angle만큼 돌린다. */
const rotate = (pts: Vec2[], x: number, y: number, angle: number): Vec2[] => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return pts.map((p) => ({ x: x + p.x * c - p.y * s, y: y + p.x * s + p.y * c }));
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
  r.polygon(points, s.flash ? t.white : t.paperShade, t.pencilDark, 2);
  const a = points[1];
  const b = points[5];
  const c = points[7];
  r.line(a.x * 0.6 + x * 0.4, a.y * 0.6 + y * 0.4, x, y, t.pencil, 1.2);
  r.line(x, y, b.x * 0.6 + x * 0.4, b.y * 0.6 + y * 0.4, t.pencil, 1.2);
  r.line(x, y, c.x * 0.5 + x * 0.5, c.y * 0.5 + y * 0.5, t.pencil, 1.2);
};

/** 낙서 벌레: 볼펜으로 그린 타원 몸통, 다리 6개, 더듬이. */
const doodleBug: ShapeDrawer = (r, x, y, size, t, s) => {
  const col = t.inkDark;
  for (let i = 0; i < 3; i++) {
    const ly = y - size * 0.4 + i * size * 0.4;
    const wiggle = (seeded(s.seed, i) - 0.5) * size * 0.3;
    r.line(x - size * 0.5, ly, x - size * 1.15, ly + wiggle, col, 1.6);
    r.line(x + size * 0.5, ly, x + size * 1.15, ly - wiggle, col, 1.6);
  }
  r.line(x - size * 0.2, y - size * 0.8, x - size * 0.5, y - size * 1.25, col, 1.4);
  r.line(x + size * 0.2, y - size * 0.8, x + size * 0.5, y - size * 1.25, col, 1.4);
  const body: Vec2[] = [];
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    body.push({ x: x + Math.cos(a) * size * 0.62, y: y + Math.sin(a) * size * 0.92 });
  }
  r.polygon(body, s.flash ? t.white : t.paper, col, 2);
  r.line(x - size * 0.45, y - size * 0.1, x + size * 0.45, y + size * 0.2, col, 1.2);
  r.line(x - size * 0.45, y + size * 0.35, x + size * 0.45, y + size * 0.55, col, 1.2);
  r.circle(x - size * 0.2, y - size * 0.45, size * 0.1, col);
  r.circle(x + size * 0.2, y - size * 0.45, size * 0.1, col);
};

/** 지우개 포탑: 분홍 고무에 파란 종이 띠. */
const eraser: ShapeDrawer = (r, x, y, size, t, s) => {
  const w = size * 1.8;
  const h = size * 1.3;
  r.roundRect(x - w / 2, y - h / 2, w, h, size * 0.25, s.flash ? t.white : t.eraser, t.pencilDark, 2);
  r.roundRect(x - w * 0.18, y - h / 2, w * 0.36, h, 0, t.ink, t.inkDark, 1.5);
  r.circle(x, y + h / 2, size * 0.22, t.pencilDark);
};

/** 지우개 가루: 적 탄. */
const eraserCrumb: ShapeDrawer = (r, x, y, size, t) => {
  r.circle(x, y, size, t.eraser, t.red, 1.8);
};

/** 잉크 얼룩: 회전 구체. */
const inkBlot: ShapeDrawer = (r, x, y, size, t) => {
  r.circle(x, y, size, t.ink);
  r.circle(x + size * 0.8, y - size * 0.6, size * 0.3, t.ink);
  r.circle(x - size * 0.7, y + size * 0.7, size * 0.22, t.ink);
};

/** 종이 다트: 유도 미사일. 진행 방향을 향한다. */
const paperDart: ShapeDrawer = (r, x, y, size, t, s) => {
  const pts = rotate(
    [
      { x: size * 1.6, y: 0 },
      { x: -size, y: -size * 0.8 },
      { x: -size * 0.4, y: 0 },
      { x: -size, y: size * 0.8 },
    ],
    x,
    y,
    s.angle ?? -Math.PI / 2,
  );
  r.polygon(pts, t.white, t.red, 1.8);
};

const inkDot: ShapeDrawer = (r, x, y, size, t) => {
  r.circle(x, y, size, t.ink);
};

/** 공책 테마의 모양들을 등록한다. 새 모양은 함수를 만들고 여기 한 줄 추가. */
export const registerNotebookShapes = (shapes: ShapeRegistry): void => {
  shapes
    .register('paperPlane', paperPlane)
    .register('crumpledBall', crumpledBall)
    .register('doodleBug', doodleBug)
    .register('eraser', eraser)
    .register('eraserCrumb', eraserCrumb)
    .register('inkBlot', inkBlot)
    .register('paperDart', paperDart)
    .register('inkDot', inkDot);
};
