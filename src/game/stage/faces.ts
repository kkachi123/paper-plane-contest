import { character as c } from '../../config/character.js';
import type { FaceId } from '../character/poses.js';
import { disc, oval, type G } from './sprites.js';

/** 얼굴은 512 크기 판에 그린다. 판의 가운데가 얼굴 가운데 */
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
const brows = (g: G, angle: number, y = 158): void => both((s) => stroke(g, 24, (k) => (k.moveTo(mx + s * 48, y + angle), k.lineTo(mx + s * 142, y - angle)), c.ink));
const blush = (g: G): void => both((s) => oval(g, mx + s * 158, 306, 34, 20, c.blush));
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

/** 머리 반지름을 1로 볼 때 얼굴 판의 배율 */
const FACE_SCALE = 1 / 235;

/** 얼굴을 원점에 그린다. simple이면 작게 보일 때 알아보기 쉬운 점 눈과 입만 그린다. */
export const paintFace = (g: G, id: FaceId, simple: boolean): void => {
  if (simple) return simpleFace(g, id);
  g.save();
  g.scale(FACE_SCALE, FACE_SCALE);
  g.translate(-mx, -EYE.y);
  drawFace[id](g);
  g.restore();
};

const simpleFace = (g: G, id: FaceId): void => {
  both((s) => {
    disc(g, s * 0.42, 0.06, 0.16, c.ink);
    oval(g, s * 0.68, 0.36, 0.17, 0.1, c.blush);
  });
  if (id === 'shout' || id === 'bright' || id === 'smile' || id === 'shock') oval(g, 0, 0.46, 0.24, 0.2, c.mouth);
  else stroke(g, 0.1, (k) => (k.moveTo(-0.14, 0.44), k.lineTo(0.14, 0.44)));
};
