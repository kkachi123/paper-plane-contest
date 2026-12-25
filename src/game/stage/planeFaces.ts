import type { P3, PanelDef } from '../../config/planeShapes.js';

export interface Face {
  points: P3[];
  color: string;
}

/** 흰 종이는 옆면과 아랫면을 푸르스름하게 칠해 두께가 읽히게 한다. */
const paper = { top: '#ffffff', under: '#cfdeee', edge: '#9db4d0', light: ['#ffffff', '#eef4fb', '#cfdeee'] };

const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a: P3): P3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export const faceNormal = (p: P3[]): P3 => unit(cross(sub(p[1], p[0]), sub(p[2], p[0])));

/** 패널에 두께를 주어 윗면, 아랫면, 옆면으로 펼치고 좌우 대칭으로 만든다. 모든 면은 바깥을 향한다. */
export function planeFaces(panels: readonly PanelDef[]): Face[] {
  const out: Face[] = [];
  for (const panel of panels) {
    let top = panel.points;
    let n = faceNormal(top);
    if (n[1] < 0) {
      top = [...top].reverse();
      n = faceNormal(top);
    }
    const low = top.map((p): P3 => [p[0] - n[0] * panel.thick, p[1] - n[1] * panel.thick, p[2] - n[2] * panel.thick]);
    const faces: Face[] = [{ points: top, color: panel.color }, { points: [...low].reverse(), color: panel.color === paper.top ? paper.under : panel.color }];
    const side = paper.light.includes(panel.color) ? paper.edge : panel.color;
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
