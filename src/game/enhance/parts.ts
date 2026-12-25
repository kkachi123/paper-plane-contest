import { look } from '../../config/look.js';
import { clamp } from '../../core/math.js';
import { inked, type G, type Piece } from '../stage/sprites.js';
import { planeSprite } from '../stage/PlaneView.js';
import { stamp } from '../stage/sprites.js';

/** 연출들이 함께 쓰는 그림과 움직임. */
export const LINE = look.outline;

/** from초부터 sec초 동안 0 → 1 */
export const ramp = (t: number, from: number, sec: number): number => clamp((t - from) / sec, 0, 1);
/** 빠르게 와서 탁 멈춘다 */
export const snap = (u: number): number => 1 - (1 - u) ** 4;

export const shape = (...pts: (readonly [number, number])[]) => (g: G): void => {
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};
export const box = (x: number, y: number, w: number, h: number, r = 3) => (g: G): void => g.roundRect(x, y, w, h, r);

export const at = (g: G, x: number, y: number, turn: number, sx: number, sy: number, draw: () => void): void => {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(sx, sy);
  draw();
  g.restore();
};

/** 비행기. sx, sy로 찌그러뜨린다. */
export const drawPlane = (g: G, id: string, scale: number, sx = 1, sy = 1): void => at(g, 0, 0, 0, sx, sy, () => stamp(g, planeSprite(id), 0, 0, scale));

const PAPER = '#ffffff';
const FOLD = '#dbe6f2';
const RED = '#ff5d73';
const BLUE = '#5a8fd6';
const GOLD = '#ffcf3f';

/** 골판지와 공책으로 만든 합체 부품들. 모두 붙는 자리를 원점으로 그린다. */
const arts = {
  /** 오른쪽 날개 장갑. 왼쪽은 뒤집어 쓴다 */
  wing: [[shape([0, -14], [46, 8], [52, 34], [8, 26]), PAPER], [shape([30, 1], [46, 8], [52, 34], [37, 31]), RED], [box(8, 4, 14, 14), FOLD]],
  booster: [[shape([-13, 30], [13, 30], [18, 44], [-18, 44]), FOLD], [box(-14, -18, 28, 50, 8), PAPER], [box(-14, -4, 28, 10, 0), BLUE]],
  nose: [[shape([0, -46], [14, -8], [10, 8], [-10, 8], [-14, -8]), RED], [shape([0, -46], [5, -8], [3, 8], [-10, 8], [-14, -8]), '#ff8394']],
  cannon: [[box(-7, -44, 14, 50, 5), FOLD], [box(-10, -48, 20, 12, 4), BLUE], [box(-13, -6, 26, 20, 6), PAPER]],
  crown: [[shape([-26, 14], [-30, -14], [-13, 0], [0, -22], [13, 0], [30, -14], [26, 14]), GOLD]],
  shield: [[shape([-24, -26], [24, -26], [28, 6], [0, 34], [-28, 6]), BLUE], [shape([-14, -16], [14, -16], [17, 3], [0, 20], [-17, 3]), PAPER]],
} satisfies Record<string, Piece[]>;

export type PartArt = keyof typeof arts;

/** 날아와 붙는 부품 하나. */
export interface PartDef {
  art: PartArt;
  /** 붙는 자리, 크기(뒤집으려면 flip), 돌린 각도 */
  x: number;
  y: number;
  scale: number;
  flip?: boolean;
  turn?: number;
  /** 날아오기 시작하는 방향(비행기에서 본 거리) */
  from: readonly [number, number];
  /** 붙는 순간(초) */
  lands: number;
}

/** 부품이 날아오는 데 걸리는 시간 */
const FLY = 0.3;

/** 때맞춰 날아와 붙고, 실패하면 떨어져 나간다. */
export const drawPart = (g: G, p: PartDef, t: number, fallen: number): void => {
  const u = ramp(t, p.lands - FLY, FLY);
  if (u <= 0) return;
  const away = 1 - u * u;
  const bump = 1 + 0.25 * Math.max(0, 1 - (t - p.lands) * 8) * (u >= 1 ? 1 : 0);
  const side = p.x === 0 ? Math.sign(p.from[0] || 1) : Math.sign(p.x);
  const x = p.x + p.from[0] * away + side * fallen * 90;
  const y = p.y + p.from[1] * away - fallen * 120 + fallen * fallen * 620;
  at(g, x, y, (p.turn ?? 0) + away * 3 + fallen * side * 5, p.scale * bump * (p.flip ? -1 : 1), p.scale * bump, () => inked(g, arts[p.art], LINE / p.scale));
};
