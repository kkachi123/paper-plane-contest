import { character as c } from '../../config/character.js';
import type { BackId, CutId, FaceWearId, HatId, Outfit } from '../../config/crowd.js';
import { look } from '../../config/look.js';
import { disc, inked, oval, poly, TAU, type G, type Piece } from './sprites.js';

/** 몸 기준 좌표(머리 반지름 = 1)를 화면에 놓는다. */
export type Place = (x: number, y: number, z: number) => { x: number; y: number };

type Pt = readonly [number, number];
const shape = (pts: readonly Pt[], fill: string): Piece => [(k) => { pts.forEach(([x, y], i) => (i ? k.lineTo(x, y) : k.moveTo(x, y))); k.closePath(); }, fill];
const body = (place: Place, pts: readonly (readonly [number, number, number])[], fill: string): Piece => shape(pts.map(([x, y, z]): Pt => { const p = place(x, y, z); return [p.x, p.y]; }), fill);
const stroke = (g: G, w: number, color: string, pts: readonly Pt[]): void => {
  g.strokeStyle = color;
  g.lineWidth = w;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};
const lineOn = (g: G, place: Place, w: number, color: string, pts: readonly (readonly [number, number, number])[]): void => stroke(g, w, color, pts.map(([x, y, z]): Pt => { const p = place(x, y, z); return [p.x, p.y]; }));
const both = (draw: (s: 1 | -1) => void): void => { draw(-1); draw(1); };

const PAPER = '#ffffff';
const FOLD = '#dfe9f4';
const GOLD = '#ffcb3d';
const DARK = '#22283a';

interface HatArt {
  /** 머리카락을 통째로 덮는다 */
  covers?: boolean;
  /** 머리의 가운데가 원점, 위가 음수 */
  draw(g: G): void;
}

/** 머리에 쓰는 것. 새 모자는 항목만 추가한다. */
export const hatArts: Record<HatId, HatArt> = {
  /** 신문지처럼 접은 종이 모자 */
  paper: {
    draw: (g) => {
      inked(g, [shape([[-1.02, -0.7], [0, -1.98], [1.02, -0.7]], PAPER), shape([[-1.3, -0.4], [-1.08, -0.92], [1.08, -0.92], [1.3, -0.4]], FOLD)], c.outline);
      stroke(g, 0.05, '#b8c7d8', [[0, -1.9], [0, -0.96]]);
    },
  },
  crown: {
    draw: (g) => {
      inked(g, [shape([[-0.82, -0.62], [-0.98, -1.62], [-0.46, -1.18], [0, -1.86], [0.46, -1.18], [0.98, -1.62], [0.82, -0.62]], GOLD)], c.outline);
      stroke(g, 0.1, '#e39a1c', [[-0.8, -0.74], [0.8, -0.74]]);
      disc(g, 0, -1.08, 0.15, '#ff5d73');
      both((s) => disc(g, s * 0.5, -0.95, 0.1, '#4fb8e8'));
    },
  },
  helmet: {
    covers: true,
    draw: (g) => {
      inked(g, [[(k) => { k.ellipse(0, -0.22, 1.28, 1.16, 0, Math.PI, TAU); k.lineTo(1.28, -0.12); k.lineTo(-1.28, -0.12); k.closePath(); }, '#ff5d73']], c.outline);
      poly(g, [[-0.2, -0.22], [-0.17, -1.36], [0.17, -1.36], [0.2, -0.22]], PAPER);
      stroke(g, 0.16, PAPER, [[-1.18, -0.2], [1.18, -0.2]]);
      oval(g, -0.72, -0.86, 0.12, 0.24, 'rgba(255,255,255,.6)', 0.6);
    },
  },
  /** 챙이 넓은 탐험가 모자 */
  explorer: {
    draw: (g) => {
      inked(g, [
        [(k) => { k.moveTo(-0.92, -0.72); k.bezierCurveTo(-0.98, -1.95, -0.3, -1.82, 0, -1.66); k.bezierCurveTo(0.3, -1.82, 0.98, -1.95, 0.92, -0.72); k.closePath(); }, '#d9b06c'],
        [(k) => k.ellipse(0, -0.66, 1.62, 0.3, 0, 0, TAU), '#e8c587'],
      ], c.outline);
      poly(g, [[-0.9, -1.04], [0.9, -1.04], [0.92, -0.78], [-0.92, -0.78]], '#8a5630');
      disc(g, 0.52, -0.91, 0.15, GOLD);
    },
  },
};

const lens = (g: G, s: number, r: number, fill: string): void => oval(g, s * 0.4, 0.05, r, r, fill);

/** 얼굴에 붙이는 것. 원점은 얼굴 가운데이고 눈은 x가 ±0.4인 자리에 있다. */
export const faceArts: Record<FaceWearId, (g: G) => void> = {
  bandage: (g) => {
    g.save();
    g.translate(0, 0.21);
    g.rotate(-0.2);
    inked(g, [[(k) => k.roundRect(-0.32, -0.1, 0.64, 0.2, 0.1), '#f3bd84']], 0.035);
    g.fillStyle = '#ffe3c2';
    g.fillRect(-0.11, -0.085, 0.22, 0.17);
    g.restore();
  },
  glasses: (g) => {
    both((s) => {
      lens(g, s, 0.31, 'rgba(255,255,255,.28)');
      stroke(g, 0.08, DARK, [[s * 0.71, 0], [s * 1.12, -0.08]]);
    });
    g.lineWidth = 0.085;
    g.strokeStyle = DARK;
    both((s) => { g.beginPath(); g.arc(s * 0.4, 0.05, 0.31, 0, TAU); g.stroke(); });
    stroke(g, 0.085, DARK, [[-0.1, 0.02], [0.1, 0.02]]);
  },
  shades: (g) => {
    stroke(g, 0.1, DARK, [[-1.12, -0.12], [1.12, -0.12]]);
    both((s) => {
      inked(g, [[(k) => { k.moveTo(s * 0.06, -0.18); k.lineTo(s * 0.8, -0.18); k.quadraticCurveTo(s * 0.8, 0.36, s * 0.44, 0.36); k.quadraticCurveTo(s * 0.1, 0.34, s * 0.06, -0.18); }, DARK]], 0.03);
      stroke(g, 0.07, 'rgba(255,255,255,.75)', [[s * 0.42 - 0.1, 0.12], [s * 0.42 + 0.08, -0.08]]);
    });
  },
  goggles: (g) => {
    stroke(g, 0.24, '#8a5630', [[-1.2, -0.02], [1.2, -0.02]]);
    both((s) => {
      disc(g, s * 0.41, 0.04, 0.42, DARK);
      disc(g, s * 0.41, 0.04, 0.36, '#d9962a');
      disc(g, s * 0.41, 0.04, 0.28, '#bfe9ff');
      disc(g, s * 0.41, 0.08, 0.13, DARK);
      oval(g, s * 0.41 - 0.1, -0.06, 0.06, 0.1, PAPER, 0.6);
    });
  },
  moustache: (g) => both((s) => {
    g.fillStyle = DARK;
    g.beginPath();
    g.moveTo(0, 0.22);
    g.quadraticCurveTo(s * 0.3, 0.12, s * 0.42, 0.3);
    g.quadraticCurveTo(s * 0.5, 0.36, s * 0.62, 0.2);
    g.quadraticCurveTo(s * 0.62, 0.52, s * 0.34, 0.46);
    g.quadraticCurveTo(s * 0.12, 0.44, 0, 0.34);
    g.fill();
  }),
  /** 눈이 커다랗게 비치는 돋보기 */
  magnifier: (g) => {
    stroke(g, 0.09, DARK, [[-1.12, -0.06], [1.12, -0.06]]);
    both((s) => {
      const x = s * 0.45;
      disc(g, x, 0.05, 0.45, '#8a5630');
      disc(g, x, 0.05, 0.36, '#e2f5ff');
      disc(g, x, 0.07, 0.23, DARK);
      disc(g, x - 0.08, -0.02, 0.08, PAPER);
      stroke(g, 0.06, 'rgba(255,255,255,.9)', [[x + 0.12, 0.27], [x + 0.25, 0.14]]);
    });
  },
};

interface BackArt {
  /** 등에 멘 것. away면 뒷모습이라 몸 앞쪽에 그려진다 */
  draw(g: G, place: Place, away: boolean, color: string): void;
  /** 앞모습에서 가슴 위로 지나가는 끈 */
  strap?(g: G, place: Place, color: string): void;
}

const straps = (g: G, place: Place, color: string): void => both((s) => {
  for (const [w, tone] of [[0.3, look.ink], [0.16, color]] as const) lineOn(g, place, w, tone, [[s * 0.42, 1.7, 0.35], [s * 0.46, 0.95, 0.55]]);
});

const cape: BackArt = {
  draw: (g, place, _away, color) => {
    inked(g, [body(place, [[-0.5, 1.72, -0.3], [0.5, 1.72, -0.3], [0.95, 0.95, -0.45], [1.28, 0.12, -0.6], [0.66, 0.26, -0.62], [0, 0.08, -0.62], [-0.66, 0.26, -0.62], [-1.28, 0.12, -0.6], [-0.95, 0.95, -0.45]], color)], c.outline);
    both((s) => lineOn(g, place, 0.06, 'rgba(0,0,0,.18)', [[s * 0.24, 1.45, -0.4], [s * 0.42, 0.4, -0.62]]));
  },
  strap: (g, place, color) => {
    for (const [w, tone] of [[0.34, look.ink], [0.2, color]] as const) lineOn(g, place, w, tone, [[-0.46, 1.66, 0.25], [0, 1.54, 0.45], [0.46, 1.66, 0.25]]);
    const p = place(0, 1.54, 0.5);
    disc(g, p.x, p.y, 0.17, look.ink);
    disc(g, p.x, p.y, 0.11, GOLD);
  },
};

/** 등에 메는 것. 새 것은 항목만 추가한다. */
export const backArts: Record<BackId, BackArt> = {
  cape,
  bag: {
    draw: (g, place, away, color) => {
      inked(g, [body(place, [[-0.8, 1.72, -0.4], [0.8, 1.72, -0.4], [0.88, 0.62, -0.4], [-0.88, 0.62, -0.4]], color)], c.outline);
      if (!away) return;
      inked(g, [body(place, [[-0.8, 1.72, -0.5], [0.8, 1.72, -0.5], [0.76, 1.24, -0.5], [-0.76, 1.24, -0.5]], '#ff8f5c'), body(place, [[-0.44, 1.02, -0.5], [0.44, 1.02, -0.5], [0.44, 0.7, -0.5], [-0.44, 0.7, -0.5]], '#ff8f5c')], c.outline * 0.6);
      const p = place(0, 1.24, -0.5);
      disc(g, p.x, p.y, 0.1, GOLD);
    },
    strap: straps,
  },
  wings: {
    draw: (g, place) => both((s) => {
      inked(g, [
        body(place, [[s * 0.3, 1.5, -0.4], [s * 2.05, 2.3, -0.5], [s * 1.9, 1.4, -0.5], [s * 1.5, 1.05, -0.5], [s * 0.3, 0.9, -0.4]], PAPER),
        body(place, [[s * 0.3, 1.1, -0.42], [s * 1.5, 1.05, -0.5], [s * 1.3, 0.55, -0.5], [s * 0.3, 0.72, -0.42]], FOLD),
      ], c.outline);
      lineOn(g, place, 0.05, '#b8c7d8', [[s * 0.4, 1.25, -0.4], [s * 1.95, 1.9, -0.5]]);
    }),
  },
  jetpack: {
    draw: (g, place, _away, color) => both((s) => {
      inked(g, [body(place, [[s * 0.5, 0.6, -0.4], [s * 0.74, -0.15, -0.4], [s * 0.98, 0.6, -0.4]], '#ff9a2e')], c.outline * 0.7, '#ff5a1f');
      inked(g, [
        body(place, [[s * 0.46, 1.62, -0.4], [s * 0.74, 2, -0.4], [s * 1.02, 1.62, -0.4]], '#ff5d73'),
        body(place, [[s * 0.46, 1.62, -0.4], [s * 1.02, 1.62, -0.4], [s * 1.02, 0.74, -0.4], [s * 0.46, 0.74, -0.4]], color),
        body(place, [[s * 0.52, 0.74, -0.4], [s * 0.96, 0.74, -0.4], [s * 1.04, 0.52, -0.4], [s * 0.44, 0.52, -0.4]], '#76859c'),
      ], c.outline);
    }),
    strap: straps,
  },
  /** 도감이 꽂힌 커다란 배낭. 어깨 위로 돌돌 만 지도가 보인다 */
  dexBag: {
    draw: (g, place, away, color) => {
      inked(g, [
        body(place, [[-1.12, 2.02, -0.45], [1.12, 2.02, -0.45], [1.12, 1.68, -0.45], [-1.12, 1.68, -0.45]], '#f3dfae'),
        body(place, [[-0.92, 1.72, -0.4], [0.92, 1.72, -0.4], [1.02, 0.42, -0.4], [-1.02, 0.42, -0.4]], color),
      ], c.outline);
      if (!away) return;
      inked(g, [body(place, [[-0.52, 1.42, -0.5], [0.52, 1.42, -0.5], [0.52, 0.62, -0.5], [-0.52, 0.62, -0.5]], '#ff5d73'), body(place, [[-0.34, 1.26, -0.5], [0.34, 1.26, -0.5], [0.34, 1.02, -0.5], [-0.34, 1.02, -0.5]], PAPER)], c.outline * 0.6);
      const p = place(0, 0.82, -0.5);
      disc(g, p.x, p.y, 0.1, GOLD);
    },
    strap: straps,
  },
};

interface CutArt {
  /** 머리까지 덮는 옷: 머리카락 대신 옷 색 두건이 보인다 */
  hood?: boolean;
  /** 몸 뒤로 나오는 것(꼬리) */
  behind?(g: G, place: Place, o: Outfit): void;
  /** 몸통 앞면 */
  front(g: G, place: Place, o: Outfit): void;
  /** 두건 장식. 머리의 가운데가 원점. away면 뒷모습 */
  head?(g: G, o: Outfit, away: boolean): void;
}

const zip = (g: G, place: Place, o: Outfit): void => lineOn(g, place, 0.08, o.stripe ?? c.stripe, [[0, 1.62, 0.5], [0, 0.72, 0.6]]);

/** 옷의 모양. 적지 않은 옷은 지퍼 달린 운동복이다. */
export const cutArts: Record<CutId, CutArt> = {
  track: { front: zip },
  taekwondo: {
    front: (g, place, o) => {
      const dark = o.stripe ?? DARK;
      lineOn(g, place, 0.15, dark, [[-0.36, 1.74, 0.35], [0.06, 1.16, 0.62], [0.36, 1.74, 0.35]]);
      lineOn(g, place, 0.2, dark, [[-0.68, 0.92, 0.2], [0, 0.82, 0.64], [0.68, 0.92, 0.2]]);
      lineOn(g, place, 0.13, dark, [[-0.2, 0.46, 0.66], [0, 0.82, 0.66], [0.22, 0.48, 0.66]]);
    },
  },
  space: {
    front: (g, place, o) => {
      lineOn(g, place, 0.24, o.stripe ?? '#ff9a2e', [[-0.5, 1.72, 0.25], [0, 1.6, 0.45], [0.5, 1.72, 0.25]]);
      inked(g, [body(place, [[-0.34, 1.3, 0.6], [0.34, 1.3, 0.6], [0.34, 0.84, 0.64], [-0.34, 0.84, 0.64]], '#8fa3bd')], 0.05);
      const dots = ['#ff5d73', GOLD, '#4fd08a'];
      dots.forEach((color, i) => {
        const p = place((i - 1) * 0.2, 1.08, 0.66);
        disc(g, p.x, p.y, 0.075, color);
      });
    },
  },
  /** 주머니가 달린 탐험가 조끼. 안에는 흰 셔츠를 입었다 */
  vest: {
    front: (g, place, o) => {
      const trim = o.stripe ?? '#8a5f2c';
      const shirt = [[-0.3, 1.76, 0.3], [0.3, 1.76, 0.3], [0.12, 0.5, 0.64], [-0.12, 0.5, 0.64]] as const;
      const [x, y] = [0.26, 0.3];
      inked(g, [body(place, shirt, PAPER)], 0.05, trim);
      both((s) => {
        inked(g, [body(place, [[s * 0.4, 1.02, 0.56], [s * (0.4 + x), 1.02, 0.42], [s * (0.4 + x), 1.02 - y, 0.46], [s * 0.4, 1.02 - y, 0.6]], '#e3c08a')], 0.045, trim);
        lineOn(g, place, 0.07, trim, [[s * 0.38, 0.94, 0.58], [s * (0.42 + x), 0.94, 0.44]]);
      });
    },
  },
  dino: {
    hood: true,
    behind: (g, place, o) => inked(g, [body(place, [[0.3, 1, -0.4], [1.1, 0.5, -0.5], [1.75, 0.72, -0.6], [1.3, 0.1, -0.5], [0.3, 0.3, -0.4]], o.suit)], c.outline),
    front: (g, place, o) => {
      const p = place(0, 1.02, 0.6);
      oval(g, p.x, p.y, 0.42, 0.46, o.stripe ?? '#eafbc9');
    },
    head: (g, o, away) => {
      const spike = o.stripe ?? '#eafbc9';
      inked(g, [-0.5, 0, 0.5].map((a): Piece => shape([[a - 0.24, -0.86 - (0.5 - Math.abs(a)) * 0.2], [a * 1.25, -1.46 + Math.abs(a) * 0.3], [a + 0.24, -0.86 - (0.5 - Math.abs(a)) * 0.2]], spike)), c.outline);
      if (away || o.hat) return;
      both((s) => {
        disc(g, s * 0.62, -0.78, 0.2, look.ink);
        disc(g, s * 0.62, -0.78, 0.14, PAPER);
        disc(g, s * 0.62, -0.76, 0.075, look.ink);
      });
    },
  },
};
