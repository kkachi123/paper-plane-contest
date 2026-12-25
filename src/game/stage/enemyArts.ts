import { disc, oval, TAU, type G, type Piece } from './sprites.js';

export const INK = '#22283a';

const ellipse = (x: number, y: number, rx: number, ry: number, turn = 0): ((g: G) => void) => (g) => {
  g.moveTo(x + Math.cos(turn) * rx, y + Math.sin(turn) * rx);
  g.ellipse(x, y, rx, ry, turn, 0, TAU);
};
const shape = (...pts: [number, number][]): ((g: G) => void) => (g) => {
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};
const both = (make: (s: number) => Piece): Piece[] => [-1, 1].map(make);

const line = (g: G, color: string, width: number, ...paths: [number, number][][]): void => {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = g.lineJoin = 'round';
  for (const path of paths) {
    g.beginPath();
    path.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  }
};
/** 가운데에서 사방으로 뾰족한 별 모양 */
const spiky = (n: number, inner: number, outer: number, cy = 0): ((g: G) => void) =>
  shape(...Array.from({ length: n * 2 }, (_, i): [number, number] => {
    const a = (i / (n * 2)) * TAU;
    const r = i % 2 ? inner : outer;
    return [Math.cos(a) * r, cy + Math.sin(a) * r];
  }));

/** 적 하나의 그림(반지름 1 기준, 아래쪽이 앞). wing은 날갯짓(-1~1). */
export interface EnemyArt {
  /** 하나로 이어져 바깥에만 테두리가 둘리는 몸 */
  body: (wing: number) => Piece[];
  /** 테두리 안쪽 무늬 */
  marks?: (g: G) => void;
  eyes: { x: number; y: number; r: number; crossed?: number; brow: number };
  /** 보스 왕관의 밑단 높이. 없으면 눈 바로 위 */
  crownY?: number;
}

/** 적 그림 목록. 키는 EnemyDef.shape. 새 적은 항목만 추가한다. */
export const enemyArts: Record<string, EnemyArt> = {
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
  /** 피구공 */
  dodgeball: {
    body: () => [[ellipse(0, 0, 0.98, 0.98), '#ff6f59']],
    marks: (g) => {
      g.save();
      g.beginPath();
      g.arc(0, 0, 0.98, 0, TAU);
      g.clip();
      g.strokeStyle = '#ffffff';
      g.lineWidth = 0.13;
      for (const s of [-1, 1]) {
        g.beginPath();
        g.arc(s * 1.25, 0, 0.72, 0, TAU);
        g.stroke();
      }
      g.restore();
      line(g, '#ffffff', 0.13, [[0, -0.95], [0, -0.42]], [[0, 0.62], [0, 0.95]]);
    },
    eyes: { x: 0.27, y: 0.06, r: 0.25, brow: 0.18 },
  },
  /** 무당벌레: 머리를 앞세우고 온다 */
  ladybug: {
    body: (w) => [
      ...both((s) => [ellipse(s * 0.82, -0.42 - w * 0.1, 0.52, 0.28, s * (-0.7 - w * 0.4)), '#e4f6ff']),
      [ellipse(0, 0.62, 0.48, 0.42), '#39415c'],
      [ellipse(0, -0.12, 0.84, 0.86), '#ff4a3d'],
    ],
    marks: (g) => {
      line(g, INK, 0.1, [[0, -0.95], [0, 0.5]]);
      for (const s of [-1, 1]) for (const [x, y, r] of [[0.42, -0.5, 0.16], [0.52, 0, 0.17], [0.28, 0.32, 0.12]]) disc(g, s * x, y, r, INK);
    },
    eyes: { x: 0.21, y: 0.72, r: 0.2, brow: 0 },
    crownY: 0.42,
  },
  /** 민들레: 홀씨를 세 갈래로 날린다 */
  dandelion: {
    body: () => [
      [shape([-0.09, 0.5], [0.09, 0.5], [0.12, 1.45], [-0.12, 1.45]), '#6fae5a'],
      [shape([0, 1.35], [0.62, 0.92], [0.3, 1.42]), '#6fae5a'],
      ...Array.from({ length: 12 }, (_, i): Piece => [ellipse(Math.cos((i / 12) * TAU) * 0.74, Math.sin((i / 12) * TAU) * 0.74 - 0.1, 0.3, 0.3), i % 2 ? '#fffdf2' : '#f1e9cf']),
      [ellipse(0, -0.1, 0.74, 0.74), '#fff7dc'],
    ],
    marks: (g) => {
      disc(g, 0, -0.1, 0.56, '#ffd23f');
      line(g, INK, 0.08, [[-0.13, 0.27], [0, 0.2], [0.13, 0.27]]);
    },
    eyes: { x: 0.24, y: -0.1, r: 0.2, brow: 0.14 },
  },
  /** 솔방울 */
  pinecone: {
    body: () => [
      [shape([-0.1, -1.3], [0.1, -1.3], [0.1, -0.8], [-0.1, -0.8]), '#6d4a2b'],
      ...[-0.62, -0.2, 0.22].flatMap((y, i): Piece[] => [-1, 1].map((s): Piece => [ellipse(s * (0.5 + (i === 1 ? 0.12 : 0)), y, 0.34, 0.3), '#8a5a30'])),
      [ellipse(0, 0, 0.72, 0.98), '#a96f3c'],
    ],
    marks: (g) => {
      for (const [y, n] of [[-0.62, 1], [-0.3, 2], [0.62, 1]] as const) {
        for (let i = 0; i <= n; i++) {
          const x = (i - n / 2) * 0.42;
          line(g, '#74471f', 0.09, [[x - 0.17, y], [x, y + 0.15], [x + 0.17, y]]);
        }
      }
    },
    eyes: { x: 0.25, y: 0.16, r: 0.23, brow: 0.16 },
  },
  /** 날다람쥐: 네 발을 활짝 편다 */
  squirrel: {
    body: (w) => [
      [ellipse(0.1 * w, -1.02, 0.3, 0.52, 0.12 * w), '#8d6440'],
      [shape([-1.12, -0.62 + w * 0.06], [1.12, -0.62 + w * 0.06], [0.92, 0.66 - w * 0.06], [-0.92, 0.66 - w * 0.06]), '#c99c70'],
      ...both((s) => [ellipse(s * 0.36, 0.1, 0.17, 0.2), '#8d6440']),
      [ellipse(0, -0.1, 0.56, 0.74), '#a87a50'],
      [ellipse(0, 0.5, 0.54, 0.48), '#a87a50'],
    ],
    marks: (g) => {
      oval(g, 0, -0.28, 0.2, 0.42, '#7d5836');
      oval(g, 0, 0.74, 0.22, 0.16, '#fbe9cf');
      disc(g, 0, 0.7, 0.08, INK);
    },
    eyes: { x: 0.25, y: 0.46, r: 0.2, brow: 0 },
  },
  /** 부엉이: 세 발씩 끊어 쏜다 */
  owl: {
    body: (w) => [
      ...both((s) => [ellipse(s * 0.88, 0.18 - w * 0.08, 0.34, 0.68, s * (-0.25 - w * 0.25)), '#7d5836']),
      ...both((s) => [shape([s * 0.16, -0.72], [s * 0.72, -0.6], [s * 0.72, -1.22]), '#8f6741']),
      [ellipse(0, 0.06, 0.82, 0.98), '#a47a50'],
    ],
    marks: (g) => {
      for (const y of [0.42, 0.66]) for (const x of [-0.3, 0, 0.3]) line(g, '#f0dcbc', 0.09, [[x - 0.09, y], [x, y + 0.09], [x + 0.09, y]]);
      for (const s of [-1, 1]) disc(g, s * 0.34, -0.28, 0.4, '#f0dcbc');
      g.fillStyle = '#ff9a2e';
      g.beginPath();
      g.moveTo(-0.13, -0.1);
      g.lineTo(0.13, -0.1);
      g.lineTo(0, 0.2);
      g.fill();
    },
    eyes: { x: 0.34, y: -0.28, r: 0.29, brow: 0.16 },
  },
  /** 날치 */
  flyingFish: {
    body: (w) => [
      ...both((s) => [shape([s * 0.2, -0.1], [s * 1.25, -0.62 - w * 0.22], [s * 1.02, 0.02 - w * 0.1], [s * 0.3, 0.42]), '#bfe6fb']),
      [shape([-0.5, -1.4], [0, -1.05], [0.5, -1.4], [0.14, -0.7], [-0.14, -0.7]), '#3f86cf'],
      [ellipse(0, 0.02, 0.46, 1.0), '#4d9ae2'],
    ],
    marks: (g) => {
      for (const y of [-0.5, -0.2, 0.1]) line(g, '#2f6fb5', 0.08, [[-0.2, y], [0, y + 0.12], [0.2, y]]);
      oval(g, 0, 0.86, 0.12, 0.06, INK);
    },
    eyes: { x: 0.25, y: 0.5, r: 0.21, brow: 0 },
  },
  /** 갈매기: 긴 날개로 크게 휘젓는다 */
  gull: {
    body: (w) => [
      [shape([-0.28, -1.15], [0.28, -1.15], [0.16, -0.5], [-0.16, -0.5]), '#e4eaf4'],
      ...both((s) => [shape([s * 0.3, -0.42], [s * 1.02, -0.72 - w * 0.26], [s * 1.5, -0.12 - w * 0.4], [s * 0.96, -0.2 - w * 0.12], [s * 0.36, 0.22]), '#9aa9c4']),
      [ellipse(0, -0.08, 0.5, 0.74), '#ffffff'],
      [ellipse(0, 0.46, 0.46, 0.44), '#ffffff'],
      [shape([-0.15, 0.74], [0.15, 0.74], [0, 1.22]), '#ffb11f'],
    ],
    eyes: { x: 0.21, y: 0.44, r: 0.19, brow: 0.14 },
  },
  /** 복어: 사방으로 뿜는다 */
  puffer: {
    body: (w) => [
      ...both((s) => [ellipse(s * 1.0, 0.1, 0.32, 0.22, s * w * 0.5), '#ffb52e']),
      [spiky(14, 0.86, 1.14), '#e8a020'],
      [ellipse(0, 0, 0.88, 0.88), '#ffd34d'],
    ],
    marks: (g) => {
      oval(g, 0, 0.46, 0.56, 0.36, '#fff6da');
      oval(g, 0, 0.36, 0.17, 0.13, '#e8705f');
    },
    eyes: { x: 0.4, y: -0.14, r: 0.26, brow: 0.12 },
  },
  /** 눈덩이 */
  snowball: {
    body: () => [
      [ellipse(-0.42, -0.62, 0.42, 0.4), '#d4e6fb'],
      [ellipse(0.5, -0.52, 0.36, 0.34), '#d4e6fb'],
      [ellipse(0, 0.05, 0.92, 0.9), '#eaf4ff'],
    ],
    marks: (g) => {
      g.strokeStyle = '#a9c8ea';
      g.lineWidth = 0.13;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(0, 0.05, 0.7, 0.5, 2.1);
      g.stroke();
      g.beginPath();
      g.arc(0, -0.1, 0.62, 3.7, 4.6);
      g.stroke();
    },
    eyes: { x: 0.3, y: 0.05, r: 0.24, brow: 0.18 },
  },
  /** 펭귄: 배로 미끄러진다 */
  penguin: {
    body: (w) => [
      ...both((s) => [ellipse(s * 0.84, -0.06, 0.22, 0.58, s * (-0.5 - w * 0.45)), '#33405f']),
      ...both((s) => [ellipse(s * 0.32, -0.96, 0.22, 0.17), '#ff9a2e']),
      [ellipse(0, -0.02, 0.72, 0.96), '#3f4d70'],
    ],
    marks: (g) => {
      oval(g, 0, -0.18, 0.46, 0.56, '#ffffff');
      for (const s of [-1, 1]) disc(g, s * 0.23, 0.44, 0.27, '#ffffff');
      g.fillStyle = '#ff9a2e';
      g.beginPath();
      g.moveTo(-0.15, 0.58);
      g.lineTo(0.15, 0.58);
      g.lineTo(0, 0.88);
      g.fill();
    },
    eyes: { x: 0.24, y: 0.42, r: 0.19, brow: 0 },
    crownY: 0.14,
  },
  /** 눈사람 */
  snowman: {
    body: () => [
      ...both((s) => [shape([s * 0.5, 0.2], [s * 1.2, -0.28], [s * 1.26, -0.18], [s * 0.6, 0.36]), '#8a5a30']),
      [ellipse(0, 0.42, 0.8, 0.76), '#eaf4ff'],
      [ellipse(0, -0.46, 0.62, 0.58), '#ffffff'],
      [shape([-0.5, -0.02], [0.5, -0.02], [0.56, 0.18], [-0.56, 0.18]), '#ff5d73'],
      [shape([0.2, 0.12], [0.44, 0.12], [0.5, 0.6], [0.24, 0.6]), '#ff5d73'],
    ],
    marks: (g) => {
      for (const y of [0.42, 0.74]) disc(g, -0.06, y, 0.09, INK);
      g.fillStyle = '#ff9a2e';
      g.beginPath();
      g.moveTo(-0.09, -0.42);
      g.lineTo(0.11, -0.42);
      g.lineTo(0.02, -0.08);
      g.fill();
    },
    eyes: { x: 0.25, y: -0.54, r: 0.18, brow: 0.14 },
    crownY: -0.86,
  },
  /** 운석: 불꼬리를 달고 떨어진다 */
  meteor: {
    body: (w) => [
      [shape([-0.74, -0.2], [-0.5, -1.25 - w * 0.1], [-0.2, -0.8], [0.06, -1.6 + w * 0.12], [0.3, -0.82], [0.58, -1.2 + w * 0.1], [0.74, -0.2]), '#ff8a2e'],
      [shape([-0.42, -0.3], [-0.2, -0.95], [0.06, -1.12 - w * 0.1], [0.3, -0.9], [0.42, -0.3]), '#ffd95a'],
      [shape([-0.9, 0.05], [-0.62, -0.55], [0.04, -0.74], [0.68, -0.52], [0.92, 0.12], [0.66, 0.72], [0, 0.92], [-0.66, 0.68]), '#8d7fa6'],
    ],
    marks: (g) => {
      for (const [x, y, r] of [[-0.52, -0.22, 0.17], [0.48, 0.5, 0.18], [0.1, -0.5, 0.12]]) disc(g, x, y, r, '#6f6288');
    },
    eyes: { x: 0.28, y: 0.12, r: 0.24, brow: 0.2 },
  },
  /** 비행접시: 옆으로 휙휙 옮겨 다닌다 */
  ufo: {
    body: () => [
      [ellipse(0, -0.34, 0.56, 0.56), '#c9f6ff'],
      [ellipse(0, 0.18, 1.18, 0.46), '#8fa0c8'],
      [ellipse(0, 0.08, 0.98, 0.3), '#c3cfe8'],
    ],
    marks: (g) => {
      oval(g, 0, -0.24, 0.38, 0.32, '#7fdc8f');
      for (const x of [-0.78, -0.28, 0.28, 0.78]) disc(g, x, 0.36 - Math.abs(x) * 0.12, 0.09, '#ffe02e');
    },
    eyes: { x: 0.17, y: -0.26, r: 0.15, brow: 0 },
  },
  /** 고장 난 위성: 빙글빙글 돌며 쏜다 */
  satellite: {
    body: () => [
      [shape([-0.05, -1.15], [0.05, -1.15], [0.05, -0.5], [-0.05, -0.5]), '#8fa0c8'],
      [ellipse(0, -1.14, 0.13, 0.13), '#ff5d73'],
      ...both((s) => [shape([s * 0.4, -0.08], [s * 0.7, -0.08], [s * 0.7, 0.1], [s * 0.4, 0.1]), '#8fa0c8']),
      ...both((s) => [shape([s * 0.66, -0.42], [s * 1.36, -0.42], [s * 1.36, 0.44], [s * 0.66, 0.44]), '#3f79d8']),
      [shape([-0.5, -0.6], [0.5, -0.6], [0.5, 0.62], [-0.5, 0.62]), '#e3e8f4'],
    ],
    marks: (g) => {
      for (const s of [-1, 1]) line(g, '#a9cbff', 0.06, [[s * 1.01, -0.4], [s * 1.01, 0.42]], [[s * 0.68, 0.01], [s * 1.34, 0.01]]);
      line(g, INK, 0.09, [[-0.2, 0.42], [-0.07, 0.32], [0.07, 0.42], [0.2, 0.32]]);
    },
    eyes: { x: 0.22, y: -0.08, r: 0.2, crossed: -0.35, brow: 0 },
  },
  /** 왕문어(보스) */
  octopus: {
    body: (w) => [
      ...[-0.78, -0.47, -0.16, 0.16, 0.47, 0.78].map((x, i): Piece => [ellipse(x * 1.08, 0.72 + (1 - Math.abs(x)) * 0.2, 0.17, 0.44, -x * 0.5 + w * (i % 2 ? 0.22 : -0.22)), i % 2 ? '#e8604f' : '#f2796a']),
      [ellipse(0, -0.14, 0.94, 0.9), '#f2796a'],
    ],
    marks: (g) => {
      for (const s of [-1, 1]) disc(g, s * 0.58, 0.3, 0.13, '#ffb3a8');
      disc(g, 0, 0.36, 0.17, '#b8402f');
      disc(g, 0, 0.36, 0.08, INK);
      for (const [x, y, r] of [[-0.42, -0.66, 0.1], [0.5, -0.56, 0.13]]) disc(g, x, y, r, '#ffa396');
    },
    eyes: { x: 0.33, y: -0.06, r: 0.24, brow: 0.2 },
    crownY: -0.66,
  },
  /** 외계 모선(보스) */
  mothership: {
    body: (w) => [
      [ellipse(0, -0.42, 0.66, 0.56), '#c9f6ff'],
      ...[-0.74, 0, 0.74].map((x): Piece => [ellipse(x, 0.56 - Math.abs(x) * 0.18 + w * 0.02, 0.2, 0.26), '#5a6796']),
      [ellipse(0, 0.12, 1.32, 0.52), '#7383b5'],
      [ellipse(0, 0, 1.08, 0.34), '#aab8de'],
    ],
    marks: (g) => {
      oval(g, 0, -0.32, 0.46, 0.36, '#7fdc8f');
      for (let i = 0; i < 7; i++) {
        const x = (i - 3) * 0.36;
        disc(g, x, 0.42 - Math.abs(x) * 0.16, 0.075, i % 2 ? '#ff5d73' : '#ffe02e');
      }
      line(g, INK, 0.05, [[-0.1, -0.1], [0, -0.14], [0.1, -0.1]]);
    },
    eyes: { x: 0.2, y: -0.34, r: 0.16, brow: 0.1 },
    crownY: -0.88,
  },
};
