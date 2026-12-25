import { seeded } from '../../src/core/math.js';
import { look, type PropKind } from '../config.js';
import { faceNormal, planeFaces, unit, type P3, type PlaneDef } from '../planes.js';
import { css, parse, type RGB } from '../Scenery.js';

type Ctx = CanvasRenderingContext2D;
const c = look.colors;
const TAU = Math.PI * 2;
const SCALE = 3;

export interface Sprite {
  img: HTMLCanvasElement;
  /** 논리 크기(가로세로 같음) */
  size: number;
}

const cache = new Map<string, Sprite>();

/** 한 번 그린 그림을 저장해 두고 다시 쓴다. 원점은 그림 한가운데. */
export function sprite(key: string, size: number, draw: (g: Ctx) => void): Sprite {
  let s = cache.get(key);
  if (!s) {
    const img = document.createElement('canvas');
    img.width = img.height = Math.ceil(size * SCALE);
    const g = img.getContext('2d')!;
    g.scale(SCALE, SCALE);
    g.translate(size / 2, size / 2);
    g.lineJoin = g.lineCap = 'round';
    draw(g);
    s = { img, size };
    cache.set(key, s);
  }
  return s;
}

export const disc = (g: Ctx, x: number, y: number, r: number, fill: string | CanvasGradient): void => {
  g.fillStyle = fill;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
};

const poly = (g: Ctx, pts: number[][], fill: string): void => {
  g.fillStyle = fill;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
};

const star = (g: Ctx, r: number, n: number, inner: number, fill: string, turn = 0): void =>
  poly(g, Array.from({ length: n * 2 }, (_, i) => {
    const a = turn + (i / (n * 2)) * TAU;
    const q = i % 2 ? r * inner : r;
    return [Math.cos(a) * q, Math.sin(a) * q];
  }), fill);

const canopy = (g: Ctx, seed: number, r: number, tones: string[]): void => {
  tones.forEach((tone, k) => {
    const s = 1 - k * 0.25;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + seeded(seed, i);
      disc(g, Math.cos(a) * r * 0.5 * s - k * 2.4, Math.sin(a) * r * 0.5 * s - k * 2.8, r * (0.42 + seeded(seed, i + 9) * 0.14) * s, tone);
    }
  });
};

const conifer = (g: Ctx, seed: number, tones: string[], points = 9, inner = 0.68): void =>
  tones.forEach((t, i) => {
    g.save();
    g.translate(-i * 1.5, -i * 2.2);
    star(g, 17 - i * 4.2, points, inner, t, seed + i * 0.4);
    g.restore();
  });

const blossoms = ['#fff3f0', '#ffd84d', '#ff7fa0', '#c58bff'];

/** 풍경 물체 그리기 목록. 새 물체는 여기에 추가한다. */
const props: Record<PropKind, (g: Ctx, seed: number) => void> = {
  tree: (g, s) => canopy(g, s, 18, s % 5 === 0 ? ['#a8562c', '#d17f38', '#efa751'] : ['#2f6f38', '#4b9447', '#7cbc5a']),
  bush: (g, s) => canopy(g, s, 10, ['#3c7f3c', '#63a84c', '#93cb63']),
  flower: (g, s) => {
    for (let i = 0; i < 7; i++) {
      const x = (seeded(s, i) - 0.5) * 32;
      const y = (seeded(s, i + 20) - 0.5) * 26;
      disc(g, x, y, 2.6, blossoms[s % blossoms.length]);
      disc(g, x, y, 1, '#e8912f');
    }
  },
  pine: (g, s) => conifer(g, s, ['#16472f', '#23633c', '#358049', '#58a05c']),
  snowPine: (g, s) => conifer(g, s, ['#4a6a96', '#8fadd3', '#d5e3f3', '#ffffff'], 7, 0.86),
  rock: (g) => {
    poly(g, [[-13, 7], [-11, -4], [-2, -11], [9, -7], [13, 5], [4, 11]], '#6f7a86');
    poly(g, [[-11, -4], [-2, -11], [9, -7], [2, -1]], '#b9c2c9');
    poly(g, [[-13, 7], [-11, -4], [2, -1], [4, 11]], '#8f9aa5');
  },
  peak: (g) => {
    poly(g, [[0, -46], [46, 34], [6, 40]], '#5c6fa3');
    poly(g, [[0, -46], [6, 40], [-46, 32]], '#a9b7dc');
    poly(g, [[0, -46], [20, -11], [9, -4], [3, -12]], '#d9c3da');
    poly(g, [[0, -46], [3, -12], [-7, 0], [-13, -11], [-24, -5]], '#ffffff');
  },
  island: (g, s) => {
    disc(g, 0, 0, 38, 'rgba(190,240,235,.45)');
    disc(g, 0, 0, 30, '#f1dfae');
    disc(g, -2, -2, 21, '#6cae55');
    for (let i = 0; i < 3; i++) {
      g.save();
      g.translate((seeded(s, i) - 0.5) * 22, (seeded(s, i + 4) - 0.5) * 22);
      disc(g, 4, 5, 9, 'rgba(20,60,40,.28)');
      star(g, 12, 7, 0.32, '#2c7a43', i);
      star(g, 8, 7, 0.32, '#63b457', i + 0.3);
      g.restore();
    }
  },
};

export const propSprite = (kind: PropKind, seed: number): Sprite => {
  const v = seed % 10;
  return sprite(`${kind}${v}`, 100, (g) => props[kind](g, v));
};

export const glow = (color: string): Sprite =>
  sprite(`glow${color}`, 64, (g) => {
    const r = g.createRadialGradient(0, 0, 0, 0, 0, 32);
    r.addColorStop(0, color);
    r.addColorStop(0.35, `${color}88`);
    r.addColorStop(1, `${color}00`);
    disc(g, 0, 0, 32, r);
  });

export const cloudSprite = (seed: number): Sprite => {
  const v = Math.abs(seed) % 5;
  return sprite(`cloud${v}`, 240, (g) => {
    const puff = (dx: number, dy: number, k: number, fill: string): void => {
      for (let i = 0; i < 7; i++) {
        const x = (i - 3) * 23 + dx;
        disc(g, x, (seeded(v, i) - 0.5) * 26 + dy, (30 - Math.abs(i - 3) * 4.5) * k, fill);
      }
    };
    puff(3, 9, 1, '#c3d6ea');
    puff(0, 0, 1, '#eef5fb');
    puff(-4, -6, 0.72, '#ffffff');
  });
};

/** 적 그리기 목록(반지름 1 기준이 아니라 px). 키는 EnemyDef.shape. */
const enemies: Record<string, (g: Ctx, r: number, wing: number) => void> = {
  crumpledBall: (g, r) => {
    const pts = Array.from({ length: 11 }, (_, i) => {
      const a = (i / 11) * TAU;
      const q = r * (0.92 + seeded(3, i) * 0.22);
      return [Math.cos(a) * q, Math.sin(a) * q];
    });
    poly(g, pts, c.ballDark);
    g.save();
    g.clip();
    disc(g, -r * 0.25, -r * 0.3, r * 0.95, c.ball);
    for (let i = 0; i < 6; i++) {
      const a = seeded(5, i) * TAU;
      poly(g, [[Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2], [Math.cos(a + 0.5) * r, Math.sin(a + 0.5) * r], [Math.cos(a + 1) * r * 0.8, Math.sin(a + 1) * r * 0.8]], i % 2 ? 'rgba(255,255,255,.75)' : 'rgba(150,120,75,.35)');
    }
    g.restore();
    eyes(g, r, 0.32, 0.05);
  },
  doodleBug: (g, r, wing) => {
    for (const s of [-1, 1]) {
      g.save();
      g.scale(s, 1);
      g.rotate(-0.25 + wing * 0.5);
      g.fillStyle = c.bugWing;
      g.beginPath();
      g.ellipse(r * 0.95, -r * 0.35, r * 0.85, r * 0.45, -0.35, 0, TAU);
      g.fill();
      g.strokeStyle = 'rgba(255,255,255,.8)';
      g.lineWidth = 1.4;
      g.stroke();
      g.restore();
    }
    g.fillStyle = '#2a4099';
    g.beginPath();
    g.ellipse(0, 0, r * 0.72, r, 0, 0, TAU);
    g.fill();
    g.fillStyle = c.bug;
    g.beginPath();
    g.ellipse(-r * 0.1, -r * 0.1, r * 0.58, r * 0.84, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#ffd84d';
    for (const y of [-0.62, -0.3]) g.fillRect(-r * 0.5, y * r, r, r * 0.15);
    eyes(g, r, 0.3, 0.35);
  },
  eraser: (g, r) => {
    const box = (x: number, y: number, w: number, h: number, q: number, fill: string): void => {
      g.fillStyle = fill;
      g.beginPath();
      g.roundRect(x, y, w, h, q);
      g.fill();
    };
    box(-r * 0.85, -r * 0.95, r * 1.7, r * 2.05, r * 0.3, c.eraserDark);
    box(-r * 0.85, -r * 1.05, r * 1.7, r * 1.95, r * 0.3, c.eraser);
    box(-r * 0.92, -r * 1.05, r * 1.84, r * 0.95, r * 0.18, c.sleeve);
    box(-r * 0.92, -r * 0.62, r * 1.84, r * 0.16, 0, '#ffffff');
    box(-r * 0.26, r * 0.62, r * 0.52, r * 0.6, r * 0.12, '#7c2f45');
    eyes(g, r, 0.36, 0.22);
  },
};

const eyes = (g: Ctx, r: number, dx: number, y: number): void => {
  for (const s of [-1, 1]) {
    disc(g, s * dx * r, y * r, r * 0.21, '#ffffff');
    disc(g, s * dx * r, (y + 0.05) * r, r * 0.11, '#22283a');
    g.strokeStyle = '#22283a';
    g.lineWidth = r * 0.1;
    g.beginPath();
    g.moveTo(s * (dx + 0.22) * r, (y - 0.32) * r);
    g.lineTo(s * (dx - 0.16) * r, (y - 0.17) * r);
    g.stroke();
  }
};

export const enemySprite = (shape: string, r: number, wing: number, flash: boolean): Sprite => {
  const w = Math.round(wing * 2);
  return sprite(`${shape}${r}|${w}|${flash}`, r * 5, (g) => {
    enemies[shape](g, r, w / 2);
    if (!flash) return;
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(255,255,255,.78)';
    g.fillRect(-r * 3, -r * 3, r * 6, r * 6);
  });
};

/** 그림의 실루엣만 어둡게 칠한 그림자. */
export const shadowOf = (key: string, s: Sprite): Sprite =>
  sprite(`shadow:${key}`, s.size, (g) => {
    g.drawImage(s.img, -s.size / 2, -s.size / 2, s.size, s.size);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#0d2a33';
    g.fillRect(-s.size, -s.size, s.size * 2, s.size * 2);
  });

const SUN = unit([-0.62, 0.78, 0.1]);
const faceCache = new Map<PlaneDef, { points: P3[]; rgb: RGB }[]>();

/** 2.5D와 같은 모형을 비스듬히 내려다본 각도로 투영하고, 면마다 햇빛 방향으로 명암을 준다. */
export const drawPlane = (g: Ctx, def: PlaneDef, scale: number, roll: number, pitch: number, flat?: string): void => {
  let faces = faceCache.get(def);
  if (!faces) faceCache.set(def, (faces = planeFaces(def).map((f) => ({ points: f.points, rgb: parse(f.color) }))));
  const [cr, sr, cp, sp] = [Math.cos(roll), Math.sin(roll), Math.cos(pitch), Math.sin(pitch)];
  const spin = ([x, y, z]: P3): P3 => {
    const [a, b] = [x * cr - y * sr, x * sr + y * cr];
    return [a, b * cp - z * sp, b * sp + z * cp];
  };
  // 늘 위에서 보므로 목록 순서(몸통 → 날개 → 덧댄 종이)대로 겹쳐 그리면 앞뒤가 맞는다
  faces
    .map((f) => {
      const p = f.points.map(spin);
      return { p, rgb: f.rgb, n: faceNormal(p) };
    })
    .filter((f) => f.n[1] > 0.02)
    .forEach((f) => {
      const lit = 0.6 + 0.42 * Math.max(0, f.n[0] * SUN[0] + f.n[1] * SUN[1] + f.n[2] * SUN[2]);
      const tone = flat ?? css([Math.min(255, f.rgb[0] * lit), Math.min(255, f.rgb[1] * lit), Math.min(255, f.rgb[2] * (lit * 0.8 + 0.2))]);
      g.fillStyle = g.strokeStyle = tone;
      g.lineWidth = 0.4;
      g.beginPath();
      f.p.forEach((q, k) => (k ? g.lineTo(q[0] * scale, q[2] * scale) : g.moveTo(q[0] * scale, q[2] * scale)));
      g.closePath();
      g.fill();
      if (!flat) g.stroke();
    });
};
