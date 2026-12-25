import { look } from '../../config/look.js';
import type { EnemyTier } from '../../config/types.js';
import { enemyArts, INK, type EnemyArt } from './enemyArts.js';
import { disc, inked, poly, silhouette, sprite, trace, type G, type Sprite } from './sprites.js';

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

/** 보스가 쓰는 왕관. y는 밑단 높이. */
const drawCrown = (g: G, y: number): void => {
  const pts = [[-0.4, y], [-0.48, y - 0.44], [-0.22, y - 0.2], [0, y - 0.54], [0.22, y - 0.2], [0.48, y - 0.44], [0.4, y]];
  g.strokeStyle = INK;
  g.lineWidth = 0.14;
  g.lineJoin = 'round';
  trace(g, pts);
  g.stroke();
  poly(g, pts, '#ffcf3f');
  disc(g, 0, y - 0.17, 0.08, '#ff5d73');
};

/** 등급마다 얼굴 위에 얹는 것: 엘리트는 선글라스, 보스는 왕관. */
const faces: Record<EnemyTier, (g: G, art: EnemyArt) => void> = {
  normal: (g, art) => drawEyes(g, art.eyes),
  elite: (g, art) => drawShades(g, art.eyes),
  boss: (g, art) => {
    drawEyes(g, { ...art.eyes, brow: art.eyes.brow || 0.16 });
    drawCrown(g, art.crownY ?? art.eyes.y - art.eyes.r * 1.5);
  },
};

/** 날갯짓을 몇 장으로 나눠 그려 둘지(한쪽 방향 기준) */
const FLAPS = 2;

/** 적 그림 한 장. flat을 주면 그 색 하나로 칠한 실루엣(번쩍임, 아직 못 만난 보스). */
export const enemySprite = (id: string, r: number, wing: number, tier: EnemyTier, flat: string | null = null): Sprite => {
  const art = enemyArts[id];
  if (!art) throw new Error(`Unknown enemy art: '${id}'`);
  const w = Math.round(wing * FLAPS);
  const key = `enemy:${id}|${r}|${w}|${tier}`;
  const s = sprite(key, r * 4.6, (g) => {
    g.scale(r, r);
    inked(g, art.body(w / FLAPS), look.outline / r);
    art.marks?.(g);
    faces[tier](g, art);
  });
  return flat ? silhouette(key, s, flat) : s;
};
