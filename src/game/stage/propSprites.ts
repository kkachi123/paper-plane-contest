import type { BiomeDef, PropKind } from '../../config/scenery.js';
import { seeded } from '../../core/math.js';
import { disc, oval, poly, sprite, TAU, type G, type Sprite } from './sprites.js';

const star = (g: G, r: number, n: number, inner: number, fill: string, turn = 0): void =>
  poly(g, Array.from({ length: n * 2 }, (_, i) => {
    const a = turn + (i / (n * 2)) * TAU;
    const q = i % 2 ? r * inner : r;
    return [Math.cos(a) * q, Math.sin(a) * q];
  }), fill);

const canopy = (g: G, seed: number, r: number, tones: string[]): void =>
  tones.forEach((tone, k) => {
    const s = 1 - k * 0.25;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + seeded(seed, i);
      disc(g, Math.cos(a) * r * 0.5 * s - k * 2.4, Math.sin(a) * r * 0.5 * s - k * 2.8, r * (0.42 + seeded(seed, i + 9) * 0.14) * s, tone);
    }
  });

const conifer = (g: G, seed: number, tones: string[], points = 9, inner = 0.68): void =>
  tones.forEach((t, i) => {
    g.save();
    g.translate(-i * 1.5, -i * 2.2);
    star(g, 17 - i * 4.2, points, inner, t, seed + i * 0.4);
    g.restore();
  });

const blossoms = ['#fff3f0', '#ffd84d', '#ff9fb8', '#d3a8ff'];
const planetTones = [['#f2a98c', '#f7c4ac'], ['#8fc9d8', '#b5e0ea'], ['#e6c878', '#f3dfa2']];

const planet = (g: G, s: number, r: number): void => {
  const [dark, light] = planetTones[s % planetTones.length];
  disc(g, 0, 0, r, dark);
  disc(g, -r * 0.18, -r * 0.2, r * 0.76, light);
  disc(g, r * 0.3, r * 0.3, r * 0.16, dark);
  disc(g, -r * 0.4, r * 0.1, r * 0.1, dark);
};

/** 풍경 물체 그리기 목록. 새 물체는 여기에 추가한다. */
const props: Record<PropKind, (g: G, seed: number) => void> = {
  tree: (g, s) => canopy(g, s, 18, s % 5 === 0 ? ['#c98a56', '#e0a868', '#efc48b'] : ['#6fa765', '#8bc07a', '#a9d592']),
  blossom: (g, s) => canopy(g, s, 16, s % 3 === 0 ? ['#e8c8d8', '#f4dfe9', '#ffffff'] : ['#e79ab4', '#f5b9cc', '#ffd9e4']),
  bush: (g, s) => canopy(g, s, 10, ['#79b070', '#97c985', '#b6dc9d']),
  flower: (g, s) => {
    for (let i = 0; i < 7; i++) {
      const x = (seeded(s, i) - 0.5) * 32;
      const y = (seeded(s, i + 20) - 0.5) * 26;
      disc(g, x, y, 2.6, blossoms[s % blossoms.length]);
      disc(g, x, y, 1, '#e8a35f');
    }
  },
  pine: (g, s) => conifer(g, s, ['#5c9474', '#74aa83', '#8dbf95', '#a9d3a8']),
  snowPine: (g, s) => conifer(g, s, ['#93aacb', '#b9cce4', '#dfe9f5', '#ffffff'], 7, 0.86),
  rock: (g) => {
    poly(g, [[-13, 7], [-11, -4], [-2, -11], [9, -7], [13, 5], [4, 11]], '#9aa5af');
    poly(g, [[-11, -4], [-2, -11], [9, -7], [2, -1]], '#c9d0d6');
    poly(g, [[-13, 7], [-11, -4], [2, -1], [4, 11]], '#b2bbc3');
  },
  peak: (g) => {
    poly(g, [[0, -46], [46, 34], [6, 40]], '#a3b1d2');
    poly(g, [[0, -46], [6, 40], [-46, 32]], '#c6d0e8');
    poly(g, [[0, -46], [20, -11], [9, -4], [3, -12]], '#e8dbe8');
    poly(g, [[0, -46], [3, -12], [-7, 0], [-13, -11], [-24, -5]], '#ffffff');
  },
  island: (g, s) => {
    disc(g, 0, 0, 38, 'rgba(220,246,242,.6)');
    disc(g, 0, 0, 30, '#f5e8c3');
    disc(g, -2, -2, 21, '#a4d190');
    for (let i = 0; i < 3; i++) {
      g.save();
      g.translate((seeded(s, i) - 0.5) * 22, (seeded(s, i + 4) - 0.5) * 22);
      star(g, 12, 7, 0.32, '#6fae78', i);
      star(g, 8, 7, 0.32, '#93c98a', i + 0.3);
      g.restore();
    }
  },
  /** 본부석 천막: 위에서 본 줄무늬 지붕 */
  tent: (g, s) => {
    const color = ['#f29aa5', '#93bfe6', '#a5d3a0'][s % 3];
    g.fillStyle = '#ffffff';
    g.fillRect(-26, -18, 52, 36);
    g.fillStyle = color;
    for (let i = 0; i < 4; i++) g.fillRect(-26 + i * 13, -18, 6.5, 36);
    g.fillStyle = 'rgba(255,255,255,.55)';
    g.fillRect(-26, -2, 52, 4);
  },
  cone: (g) => {
    oval(g, 0, 5, 9, 4, '#e88a4a');
    poly(g, [[0, -14], [6, 5], [-6, 5]], '#f5a263');
    poly(g, [[-2.6, -6], [2.6, -6], [4, -1], [-4, -1]], '#ffffff');
  },
  ball: (g) => {
    disc(g, 0, 0, 7, '#ffffff');
    disc(g, 0, 0, 2.4, '#8d99a8');
    for (let i = 0; i < 5; i++) disc(g, Math.cos((i / 5) * TAU) * 5.6, Math.sin((i / 5) * TAU) * 5.6, 1.5, '#8d99a8');
  },
  planet: (g, s) => planet(g, s, 22),
  ringPlanet: (g, s) => {
    planet(g, s + 1, 18);
    g.strokeStyle = '#efe4c8';
    g.lineWidth = 4;
    g.beginPath();
    g.ellipse(0, 0, 32, 9, -0.35, 0, Math.PI);
    g.stroke();
  },
  star: (g, s) => star(g, 5 + (s % 4), 4, 0.36, '#fff6cf', Math.PI / 4),
};

/** 종류마다 그려 두는 가짓수 */
const VARIANTS = 10;

export const propSprite = (kind: PropKind, seed: number, tint?: BiomeDef['tint']): Sprite => {
  const v = seed % VARIANTS;
  return sprite(`${kind}${v}${tint?.color ?? ''}`, 100, (g) => {
    props[kind](g, v);
    if (!tint) return;
    // 그림이 있는 자리에만 빛깔을 덧입힌다
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = tint.amount;
    g.fillStyle = tint.color;
    g.fillRect(-50, -50, 100, 100);
  });
};
