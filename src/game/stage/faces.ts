import type * as THREE from 'three';
import { character as c } from '../../config/character.js';
import type { FaceId } from '../character/poses.js';
import { canvasTexture } from './geometry.js';

type G = CanvasRenderingContext2D;
const SIZE = 512;
/** 두 눈의 가운데에서 떨어진 거리와 높이 */
const EYE = { dx: 92, y: 226 };

const stroke = (g: G, w: number, path: (g: G) => void, color: string = c.ink): void => {
  g.lineWidth = w;
  g.strokeStyle = color;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  path(g);
  g.stroke();
};
const both = (draw: (s: number) => void): void => [-1, 1].forEach(draw);
const mx = SIZE / 2;

const oval = (g: G, x: number, y: number, rx: number, ry: number, color: string): void => {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
};

/** 진지한 눈: 눈꺼풀이 반듯하고 눈빛이 형형하다. look은 눈동자가 향하는 곳. */
const sternEyes = (g: G, open = 1, lookX = 0, lookY = 0): void =>
  both((s) => {
    const x = mx + s * EYE.dx;
    oval(g, x, EYE.y + 10, 43, 40 * open, '#ffffff');
    oval(g, x + lookX, EYE.y + 8 + lookY, 27, 30 * open, c.ink);
    oval(g, x + lookX + 10, EYE.y - 5 + lookY, 9, 9, '#ffffff');
    oval(g, x + lookX - 9, EYE.y + 19 + lookY, 5, 5, '#ffffff');
    stroke(g, 13, (k) => (k.moveTo(x - 46, EYE.y - 18 * open + s * 5), k.lineTo(x + 46, EYE.y - 18 * open - s * 5)));
  });
/** 치켜세운 눈썹. angle이 클수록 화난 듯 진지하다 */
const brows = (g: G, angle: number, y = 158): void => both((s) => stroke(g, 24, (k) => (k.moveTo(mx + s * 48, y + angle), k.lineTo(mx + s * 142, y - angle)), c.hair));
const blush = (g: G): void => both((s) => oval(g, mx + s * 158, 306, 34, 20, 'rgba(255,110,120,.5)'));
const openMouth = (g: G, w: number, h: number, y = 318): void => {
  g.fillStyle = c.mouth;
  g.strokeStyle = c.ink;
  g.lineWidth = 9;
  g.beginPath();
  g.moveTo(mx - w, y);
  g.quadraticCurveTo(mx, y - 12, mx + w, y);
  g.quadraticCurveTo(mx + w * 0.8, y + h, mx, y + h);
  g.quadraticCurveTo(mx - w * 0.8, y + h, mx - w, y);
  g.fill();
  g.stroke();
  oval(g, mx, y + h * 0.78, w * 0.45, h * 0.16, '#ff8fa0');
};

/** 표정 목록. 새 표정은 그리는 함수만 추가한다. */
const drawFace: Record<FaceId, (g: G) => void> = {
  serious: (g) => {
    blush(g);
    sternEyes(g);
    brows(g, 20);
    stroke(g, 12, (k) => (k.moveTo(mx - 34, 334), k.quadraticCurveTo(mx, 322, mx + 34, 334)));
  },
  shout: (g) => {
    blush(g);
    sternEyes(g);
    brows(g, 26, 150);
    openMouth(g, 56, 76);
  },
  think: (g) => {
    blush(g);
    sternEyes(g, 0.72, 10, -14);
    brows(g, 12, 164);
    stroke(g, 12, (k) => (k.moveTo(mx - 24, 340), k.quadraticCurveTo(mx + 4, 318, mx + 34, 336)));
  },
  bright: (g) => {
    blush(g);
    sternEyes(g, 1.18);
    brows(g, 6, 132);
    openMouth(g, 62, 66, 312);
  },
  smile: (g) => {
    blush(g);
    both((s) => stroke(g, 17, (k) => k.arc(mx + s * EYE.dx, EYE.y + 32, 38, Math.PI * 1.12, Math.PI * 1.88)));
    brows(g, 6, 146);
    openMouth(g, 74, 80, 300);
  },
  shock: (g) => {
    both((s) => {
      oval(g, mx + s * EYE.dx, EYE.y + 8, 54, 58, c.ink);
      oval(g, mx + s * EYE.dx, EYE.y + 8, 44, 48, '#ffffff');
      oval(g, mx + s * EYE.dx, EYE.y + 8, 11, 11, c.ink);
    });
    brows(g, -16, 124);
    oval(g, mx, 352, 40, 56, c.ink);
    oval(g, mx, 354, 30, 45, c.mouth);
  },
};

export const faceTextures = (): Record<FaceId, THREE.CanvasTexture> =>
  Object.fromEntries((Object.keys(drawFace) as FaceId[]).map((id) => [id, canvasTexture(SIZE, drawFace[id])])) as Record<FaceId, THREE.CanvasTexture>;
