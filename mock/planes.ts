import { look } from './config.js';

export type P3 = readonly [number, number, number];

/** 접힌 종이 한 장. 오른쪽 절반만 적으면 왼쪽은 대칭으로 만든다. */
export interface PanelDef {
  points: P3[];
  color: string;
  /** 종이 두께(여러 겹 접힌 곳일수록 두껍다) */
  thick: number;
}

export interface PlaneDef {
  id: string;
  name: string;
  panels: PanelDef[];
  /** 비행운이 시작되는 날개 끝 */
  tip: P3;
}

export interface Face {
  points: P3[];
  color: string;
}

const c = look.colors;
const WHITE = c.paperLight;
const FOLD = '#eef4fb';
const BODY = '#cfdeee';
const EDGE = '#9db4d0';
const RED = c.missile;
const NAVY = '#2f5d9b';

/** 비행기 목록. 앞은 -z, 위는 +y. 새 모양은 항목만 추가하면 두 화면과 선택 버튼에 함께 나온다. */
export const planes: PlaneDef[] = [
  {
    id: 'dart',
    name: '다트형',
    tip: [23, 17.6, 21],
    panels: [
      { points: [[0.6, 0, -38], [3.4, 3, 21], [0.6, -14, 21]], color: BODY, thick: 1 },
      { points: [[0.6, 0, -38], [23, 15.6, 21], [3.4, 3, 21]], color: WHITE, thick: 1.2 },
      { points: [[0.8, 1.6, -36], [13.5, 10.8, -1], [3.2, 4.6, 9]], color: FOLD, thick: 1.8 },
      { points: [[14.6, 10.4, 0], [23, 15.6, 21], [26, 25.6, 23]], color: RED, thick: 1 },
      { points: [[12, 9.2, 14.5], [20.4, 14.6, 14.5], [23, 16.6, 21], [11.6, 9.4, 21]], color: RED, thick: 0.6 },
    ],
  },
  {
    id: 'glider',
    name: '글라이더',
    tip: [33, 22, 15],
    panels: [
      { points: [[0.6, 0, -25], [3, 3, 18], [0.6, -11, 18], [0.6, -8, -20]], color: BODY, thick: 1 },
      { points: [[0.6, 1, -26], [9, 5.5, -25], [33, 20, 2], [33, 20, 14], [3, 3, 18]], color: WHITE, thick: 1.2 },
      { points: [[0.8, 4.8, -26], [9, 8.9, -25.4], [33, 23.2, 1.6], [30, 21.8, 5], [8, 8.7, -13], [0.8, 5.2, -13]], color: FOLD, thick: 2.4 },
      { points: [[33, 20, 1], [33, 20, 14], [36.5, 31.2, 17], [36.5, 31.2, 9]], color: NAVY, thick: 1 },
      { points: [[13, 9, 8], [28, 18.1, 6.6], [28, 18.2, 10.4], [13, 9.2, 12.2]], color: NAVY, thick: 0.6 },
    ],
  },
  {
    id: 'jet',
    name: '제트형',
    tip: [27, 17, 18],
    panels: [
      { points: [[0.6, 0, -42], [4, 3.6, 20], [0.6, -10, 20]], color: BODY, thick: 1 },
      { points: [[0.6, 0, -42], [7, 5, -10], [27, 16, 12], [27, 16, 18], [15, 9.9, 15], [4, 3.6, 20]], color: WHITE, thick: 1.4 },
      { points: [[0.8, 1.8, -39], [6, 6.2, -9], [9.5, 8.4, 5], [3.4, 5.4, 10]], color: FOLD, thick: 2.2 },
      { points: [[8, 6.5, 4], [8.6, 6.7, 19], [13.5, 22.4, 24], [13, 21.2, 17]], color: RED, thick: 1.1 },
      { points: [[21, 13.6, 5.6], [27, 17, 12], [27, 17, 18], [21, 13.6, 16.4]], color: RED, thick: 0.6 },
    ],
  },
];

const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a: P3): P3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export const faceNormal = (p: P3[]): P3 => unit(cross(sub(p[1], p[0]), sub(p[2], p[0])));

/** 패널에 두께를 주어 윗면, 아랫면, 옆면으로 펼치고 좌우 대칭으로 만든다. 모든 면은 바깥을 향한다. */
export function planeFaces(def: PlaneDef): Face[] {
  const out: Face[] = [];
  for (const panel of def.panels) {
    let top = panel.points;
    let n = faceNormal(top);
    if (n[1] < 0) {
      top = [...top].reverse();
      n = faceNormal(top);
    }
    const low = top.map((p): P3 => [p[0] - n[0] * panel.thick, p[1] - n[1] * panel.thick, p[2] - n[2] * panel.thick]);
    const faces: Face[] = [{ points: top, color: panel.color }, { points: [...low].reverse(), color: panel.color === WHITE ? BODY : panel.color }];
    const side = panel.color === WHITE || panel.color === FOLD || panel.color === BODY ? EDGE : panel.color;
    top.forEach((p, i) => {
      const j = (i + 1) % top.length;
      faces.push({ points: [p, low[i], low[j], top[j]], color: side });
    });
    for (const f of faces) {
      out.push(f, { color: f.color, points: f.points.map((p): P3 => [-p[0], p[1], p[2]]).reverse() });
    }
  }
  return out;
}
