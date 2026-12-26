import { scenery as cfg, type LandmarkDef, type LandmarkKind } from '../../config/scenery.js';
import { disc, poly, trace, type G } from './sprites.js';

/** 볼거리를 그리는 데 필요한 것. 거리는 모두 그 맵의 시작에서 잰다. */
export interface Sight {
  /** 거리 → 화면 세로 위치 */
  y: (d: number) => number;
  /** 화면에 보이는 거리의 아래와 위 */
  low: number;
  top: number;
  wallX: (d: number) => number;
}

type P = readonly [number, number];
const strokes = (g: G, color: string, width: number, ...paths: P[][]): void => {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  for (const path of paths) path.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};
const box = (g: G, x: number, y: number, w: number, h: number, fill: string): void => {
  g.fillStyle = fill;
  g.fillRect(x, y, w, h);
};

/** 햇빛을 받는 왼쪽 면과 그늘진 오른쪽 면. (x, y)는 밑변의 가운데 */
const pyramid = (g: G, x: number, y: number, w: number, h: number): void => {
  const ridge: P = [x + w * 0.14, y + h * 0.1];
  poly(g, [[x + w * 0.5, y - h * 0.04], [x + w * 0.95, y + h * 0.12], ridge], 'rgba(120,70,30,.22)');
  poly(g, [[x, y - h], ridge, [x - w / 2, y]], '#fbdc9a');
  poly(g, [[x, y - h], [x + w / 2, y], ridge], '#cf9349');
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    strokes(g, 'rgba(160,104,48,.4)', 1.4, [[x - (w / 2) * t, y - h * (1 - t)], [x + w * 0.14 * t, y - h * (1 - t) + h * 0.1 * t], [x + (w / 2) * t, y - h * (1 - t)]]);
  }
  poly(g, [[x, y - h], [x + w * 0.035, y - h * 0.735], [x - w * 0.13, y - h * 0.74]], '#fff3cf');
};

/** 원점은 그림 아래 끝의 가운데. */
const still: Record<Exclude<LandmarkKind, 'wall'>, (g: G) => void> = {
  pyramids: (g) => {
    pyramid(g, 78, -72, 150, 104);
    pyramid(g, -52, -34, 208, 150);
    pyramid(g, 92, -8, 104, 70);
  },
  eiffel: (g) => {
    const dark = '#8a5f56';
    const mid = '#a97668';
    g.fillStyle = 'rgba(110,60,70,.16)';
    g.beginPath();
    g.ellipse(12, 0, 92, 14, 0, 0, Math.PI * 2);
    g.fill();
    // 네 다리가 휘어 오르며 하나로 모인다
    for (const s of [-1, 1]) {
      g.fillStyle = mid;
      g.beginPath();
      g.moveTo(s * 80, 0);
      g.quadraticCurveTo(s * 34, -92, s * 9, -292);
      g.lineTo(0, -292);
      g.quadraticCurveTo(s * 8, -120, s * 44, 0);
      g.fill();
    }
    g.strokeStyle = dark;
    g.lineWidth = 6;
    g.beginPath();
    g.arc(0, -8, 45, Math.PI * 1.06, Math.PI * 1.94);
    g.stroke();
    const half = (up: number): number => 80 * (1 - up / 300) ** 2.1 + 5;
    for (let up = 84; up < 280; up += 20) {
      const [a, b] = [half(up), half(up + 20)];
      strokes(g, dark, 2, [[-a, -up], [b, -up - 20]], [[a, -up], [-b, -up - 20]]);
    }
    for (const s of [-1, 1]) for (let up = 8; up < 60; up += 17) strokes(g, dark, 1.8, [[s * (half(up) + 1), -up], [s * (half(up + 17) - 24), -up - 17]], [[s * (half(up) - 28), -up], [s * half(up + 17), -up - 17]]);
    box(g, -50, -74, 100, 12, dark);
    box(g, -53, -78, 106, 5, '#d8a993');
    box(g, -28, -142, 56, 9, dark);
    box(g, -30, -145, 60, 4, '#d8a993');
    box(g, -11, -296, 22, 8, dark);
    strokes(g, dark, 3, [[0, -296], [0, -326]]);
    disc(g, 0, -300, 7, '#ffe9a6');
  },
  arch: (g) => {
    g.fillStyle = 'rgba(110,60,70,.16)';
    g.fillRect(-74, -8, 164, 16);
    box(g, -78, -112, 156, 112, '#f3e2cf');
    box(g, 60, -112, 18, 112, '#d3b7a2');
    box(g, -84, -124, 168, 16, '#fbeee0');
    box(g, -84, -110, 168, 4, '#cfae98');
    box(g, -78, -74, 156, 4, '#cfae98');
    g.fillStyle = '#b98f86';
    g.beginPath();
    g.moveTo(-25, 0);
    g.lineTo(-25, -50);
    g.arc(0, -50, 25, Math.PI, 0);
    g.lineTo(25, 0);
    g.fill();
    for (const s of [-1, 1]) box(g, s * 51 - 12, -58, 24, 36, '#e0c7b2');
    for (let i = -3; i <= 3; i++) box(g, i * 21 - 6, -100, 12, 14, '#dfc4ae');
  },
  /** 성벽 위의 망루: 두 겹 기와지붕 */
  gate: (g) => {
    const roof = (y: number, half: number, h: number): void => {
      poly(g, [[-half - 14, y - 6], [-half, y], [half, y], [half + 14, y - 6], [half * 0.72, y - h], [-half * 0.72, y - h]], '#5d7468');
      strokes(g, '#7f978a', 2, ...Array.from({ length: 9 }, (_, i): P[] => [[(i - 4) * half * 0.22, y - 3], [(i - 4) * half * 0.165, y - h + 2]]));
      strokes(g, '#e9c46a', 4, [[-half * 0.72, y - h], [half * 0.72, y - h]]);
    };
    g.fillStyle = 'rgba(50,70,50,.18)';
    g.fillRect(-104, -6, 220, 16);
    box(g, -108, -70, 216, 70, '#c9bda3');
    for (let i = 0; i < 4; i++) strokes(g, '#aa9c80', 1.4, [[-106, -58 + i * 16], [106, -58 + i * 16]]);
    for (let i = 0; i < 10; i++) box(g, -108 + i * 22.4, -82, 14, 13, '#d9ceb6');
    g.fillStyle = '#6d6152';
    g.beginPath();
    g.moveTo(-23, 0);
    g.lineTo(-23, -28);
    g.arc(0, -28, 23, Math.PI, 0);
    g.lineTo(23, 0);
    g.fill();
    box(g, -62, -110, 124, 30, '#c8584c');
    for (let i = 0; i < 5; i++) box(g, -52 + i * 23, -106, 12, 24, '#f3dfb4');
    roof(-106, 74, 22);
    box(g, -40, -142, 80, 16, '#c8584c');
    roof(-138, 50, 24);
    for (const s of [-1, 1]) {
      disc(g, s * 80, -92, 8, '#e8574a');
      box(g, s * 80 - 4, -102, 8, 3, '#e9c46a');
      box(g, s * 80 - 4, -85, 8, 3, '#e9c46a');
    }
  },
};

/** 성벽을 잇는 점, 흉벽, 망루 사이의 거리(px) */
const WALL = { step: 20, tooth: 14, tower: 640 };

/** 산등성이를 따라 맵 끝까지 이어지는 성벽. 위에서 비스듬히 본 모습 */
const wall = (g: G, { at: from }: LandmarkDef, { y, low, top, wallX }: Sight): void => {
  const a = Math.max(from, Math.floor(low / WALL.step) * WALL.step - WALL.step);
  const b = Math.min(cfg.biomeLength, top + WALL.step * 2);
  if (a >= b) return;
  const w = cfg.wallHalf;
  const edge = (side: number, shift = 0): P[] => {
    const out: P[] = [];
    for (let d = a; d <= b; d += WALL.step) out.push([wallX(d) + side, y(d) + shift]);
    return out;
  };
  const band = (l: P[], r: P[], fill: string): void => {
    g.fillStyle = fill;
    trace(g, [...l, ...r.reverse()]);
    g.fill();
  };
  band(edge(-w + 4, 10), edge(w + 16, 10), 'rgba(50,80,50,.2)');
  band(edge(-w), edge(w + 7), '#9c8f76');
  band(edge(-w), edge(w), '#e2d7bd');
  for (let d = Math.ceil(a / 40) * 40; d < b; d += 40) strokes(g, 'rgba(150,134,104,.5)', 1.4, [[wallX(d) - w + 6, y(d)], [wallX(d) + w - 6, y(d)]]);
  for (let d = Math.ceil(a / WALL.tooth) * WALL.tooth; d < b; d += WALL.tooth) {
    if ((d / WALL.tooth) % 2 === 0) continue;
    for (const s of [-1, 1]) box(g, wallX(d) + s * w - 4, y(d) - 8, 8, 11, '#b9ab8d');
  }
  for (let d = from + WALL.tower; d < cfg.biomeLength - cfg.blend; d += WALL.tower) {
    if (d < a - 100 || d > b + 100) continue;
    const [x, at] = [wallX(d), y(d)];
    box(g, x - 34, at - 34, 80, 62, 'rgba(50,80,50,.2)');
    box(g, x - 38, at - 44, 76, 66, '#c3b698');
    box(g, x - 38, at + 4, 76, 18, '#9c8f76');
    for (let i = 0; i < 3; i++) box(g, x - 25 + i * 21, at + 8, 9, 10, '#6d6152');
    for (let i = 0; i < 5; i++) box(g, x - 38 + i * 16.5, at - 52, 10, 10, '#d9ceb6');
    poly(g, [[x - 31, at - 6], [x + 31, at - 6], [x + 22, at - 34], [x - 22, at - 34]], '#5d7468');
    strokes(g, '#e9c46a', 3, [[x - 22, at - 34], [x + 22, at - 34]]);
  }
};

export const drawLandmark = (g: G, def: LandmarkDef, sight: Sight): void => {
  if (def.kind === 'wall') return wall(g, def, sight);
  g.save();
  g.translate(def.x, sight.y(def.at));
  still[def.kind](g);
  g.restore();
};
