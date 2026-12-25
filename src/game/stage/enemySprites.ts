import { look } from '../../config/look.js';
import { disc, inked, oval, silhouette, sprite, TAU, type G, type Piece, type Sprite } from './sprites.js';

const INK = '#22283a';

const ellipse = (x: number, y: number, rx: number, ry: number, turn = 0): ((g: G) => void) => (g) => {
  g.moveTo(x + Math.cos(turn) * rx, y + Math.sin(turn) * rx);
  g.ellipse(x, y, rx, ry, turn, 0, TAU);
};
const shape = (...pts: [number, number][]): ((g: G) => void) => (g) => {
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};
const both = (make: (s: number) => Piece): Piece[] => [-1, 1].map(make);

/** 적 하나의 그림(반지름 1 기준, 아래쪽이 앞). wing은 날갯짓(-1~1). */
interface EnemyArt {
  /** 하나로 이어져 바깥에만 테두리가 둘리는 몸 */
  body: (wing: number) => Piece[];
  /** 테두리 안쪽 무늬 */
  marks?: (g: G) => void;
  eyes: { x: number; y: number; r: number; crossed?: number; brow: number };
}

/** 적 그림 목록. 키는 EnemyDef.shape. 새 적은 항목만 추가한다. */
const arts: Record<string, EnemyArt> = {
  /** 비둘기: 앞만 보는 멍한 눈 */
  pigeon: {
    body: (w) => [
      [shape([-0.34, -1.25], [0.34, -1.25], [0.2, -0.5], [-0.2, -0.5]), '#5b6c96'],
      ...both((s) => [ellipse(s * 0.98, -0.2 - w * 0.16, 0.74, 0.36, s * (-0.3 - w * 0.42)), '#c6d3ee']),
      [ellipse(0, -0.1, 0.66, 0.78), '#94a8d4'],
      [ellipse(0, 0.42, 0.56, 0.52), '#6780bd'],
      [shape([-0.17, 0.72], [0.17, 0.72], [0, 1.1]), '#ff9a2e'],
    ],
    marks: (g) => oval(g, 0, 0.02, 0.46, 0.15, '#49bfa4'),
    eyes: { x: 0.25, y: 0.4, r: 0.23, brow: 0 },
  },
  /** 꿀벌: 눈이 몰려서 비틀거린다 */
  bee: {
    body: (w) => [
      [shape([-0.14, -0.8], [0.14, -0.8], [0, -1.28]), INK],
      ...both((s) => [ellipse(s * 0.86, -0.36 - w * 0.12, 0.62, 0.4, s * (-0.5 - w * 0.4)), '#e4f6ff']),
      [ellipse(0, 0, 0.76, 0.94), '#ffc21f'],
    ],
    marks: (g) => {
      g.save();
      g.beginPath();
      g.ellipse(0, 0, 0.76, 0.94, 0, 0, TAU);
      g.clip();
      g.fillStyle = INK;
      for (const y of [-0.72, -0.3]) g.fillRect(-1, y, 2, 0.22);
      g.restore();
    },
    eyes: { x: 0.29, y: 0.3, r: 0.28, crossed: 0.4, brow: 0 },
  },
  /** 먹구름: 눈썹을 찌푸리고 번개를 달고 다닌다 */
  stormCloud: {
    body: () => [
      [shape([-0.2, 0.5], [0.3, 0.5], [0.12, 0.86], [0.36, 0.86], [-0.16, 1.5], [0, 1.02], [-0.3, 1.02]), '#ffe02e'],
      [ellipse(-0.74, 0.12, 0.52, 0.48), '#5a678c'],
      [ellipse(0.74, 0.12, 0.52, 0.48), '#5a678c'],
      [ellipse(-0.36, -0.36, 0.52, 0.5), '#6f7da5'],
      [ellipse(0.38, -0.4, 0.54, 0.52), '#6f7da5'],
      [ellipse(0, 0.12, 0.84, 0.62), '#64719a'],
    ],
    eyes: { x: 0.33, y: 0.04, r: 0.25, brow: 0.2 },
  },
};

const drawEyes = (g: G, e: EnemyArt['eyes']): void => {
  for (const s of [-1, 1]) {
    disc(g, s * e.x, e.y, e.r, '#ffffff');
    disc(g, s * (e.x - (e.crossed ?? 0) * e.r), e.y + e.r * 0.15, e.r * 0.55, INK);
    if (!e.brow) continue;
    g.strokeStyle = INK;
    g.lineWidth = 0.16;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(s * (e.x + 0.28), e.y - e.r - e.brow);
    g.lineTo(s * (e.x - 0.2), e.y - e.r + 0.06);
    g.stroke();
  }
};

/** 엘리트용 선글라스. 눈 위치에 맞춰 어떤 적에게나 씌운다. */
const drawShades = (g: G, e: EnemyArt['eyes']): void => {
  const w = e.r * 2.3;
  g.fillStyle = INK;
  g.fillRect(-e.x - w / 2, e.y - e.r * 0.85, e.x * 2 + w, e.r * 0.5);
  for (const s of [-1, 1]) {
    g.beginPath();
    g.roundRect(s * e.x * 1.12 - w / 2, e.y - e.r * 0.85, w, e.r * 1.8, e.r * 0.5);
    g.fill();
  }
  g.strokeStyle = '#ffffff';
  g.lineWidth = 0.07;
  g.lineCap = 'round';
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(s * e.x * 1.12 - w * 0.22, e.y + e.r * 0.4);
    g.lineTo(s * e.x * 1.12 + w * 0.02, e.y - e.r * 0.45);
    g.stroke();
  }
};

/** 날갯짓을 몇 장으로 나눠 그려 둘지(한쪽 방향 기준) */
const FLAPS = 2;

export const enemySprite = (id: string, r: number, wing: number, elite: boolean, flash: boolean): Sprite => {
  const art = arts[id];
  if (!art) throw new Error(`Unknown enemy art: '${id}'`);
  const w = Math.round(wing * FLAPS);
  const key = `enemy:${id}|${r}|${w}|${elite}`;
  const s = sprite(key, r * 4.6, (g) => {
    g.scale(r, r);
    inked(g, art.body(w / FLAPS), look.outline / r);
    art.marks?.(g);
    (elite ? drawShades : drawEyes)(g, art.eyes);
  });
  return flash ? silhouette(key, s, '#ffffff') : s;
};
