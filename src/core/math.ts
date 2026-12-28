/** 2D 좌표. */
export interface Vec2 {
  x: number;
  y: number;
}

/** 사각 영역(논리 좌표). */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const clamp = (v: number, min: number, max: number): number => Math.max(min, Math.min(max, v));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const circlesOverlap = (ax: number, ay: number, ar: number, bx: number, by: number, br: number): boolean => {
  const dx = ax - bx;
  const dy = ay - by;
  const r = ar + br;
  return dx * dx + dy * dy <= r * r;
};

export const pointInRect = (p: Vec2, r: Rect): boolean => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

/** 차례마다 커지는 값. 표의 n번째가 n번째 차례의 값이고, 표가 끝나면 차례마다 beyond를 곱한다. cap이 있으면 거기서 멈춘다. */
export interface Growth {
  table: readonly number[];
  beyond: number;
  cap?: number;
}

/** 차례(0부터)에 맞는 값 */
export const grown = ({ table, beyond, cap = Infinity }: Growth, turn: number): number => {
  const last = table.length - 1;
  return Math.min(cap, table[Math.min(turn, last)] * beyond ** Math.max(0, turn - last));
};

/** 시드로 0~1 난수를 만든다(같은 시드면 항상 같은 값). */
export const seeded = (seed: number, i: number): number => {
  const s = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
