import { look } from '../../config/look.js';
import { SpriteSheet, type Region } from '../../core/SpriteSheet.js';

export type G = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;

/** 선명하게 보이도록 논리 크기보다 크게 그려 둔다 */
const SCALE = 3;
/** 그림을 모으는 판의 한 변과, 이보다 큰 그림은 따로 두는 기준(px) */
const PAGE = 1024;
const PACK_MAX = 270;

export interface Sprite extends Region {
  /** 논리 크기(가로세로 같음) */
  size: number;
}

/** 함께 찍히는 그림끼리 같은 장에 모은다. shots는 탄과 효과, common은 나머지 */
export type SheetName = 'shots' | 'common';

const sheets: Record<SheetName, SpriteSheet> = { shots: new SpriteSheet(PAGE), common: new SpriteSheet(PAGE) };
const cache = new Map<string, Sprite>();

const pixels = (size: number): number => Math.ceil(size * SCALE);

/** 혼자 쓰는 그림판. */
const alone = (img: HTMLCanvasElement, size: number): Region => {
  // 크기를 다시 넣으면 쓰던 그림판도 깨끗하게 비워진다
  img.width = img.height = pixels(size);
  return { img, sx: 0, sy: 0, sw: img.width, sh: img.height };
};

/** 내준 자리 안에만 그린다. 원점은 그림 한가운데. */
const paint = (at: Region, size: number, draw: (g: G) => void): Sprite => {
  const g = at.img.getContext('2d');
  if (!g) throw new Error('Canvas 2D is not supported');
  g.save();
  g.beginPath();
  g.rect(at.sx, at.sy, at.sw, at.sh);
  g.clip();
  g.translate(at.sx + at.sw / 2, at.sy + at.sh / 2);
  g.scale(SCALE, SCALE);
  g.lineJoin = g.lineCap = 'round';
  draw(g);
  g.restore();
  return { ...at, size };
};

/** 한 번 그린 그림을 저장해 두고 다시 쓴다. 작은 그림은 한 장에 모으고, 보스처럼 큰 그림은 따로 둔다. */
export const sprite = (key: string, size: number, draw: (g: G) => void, sheet: SheetName = 'common'): Sprite => {
  let s = cache.get(key);
  if (!s) {
    const px = pixels(size);
    s = paint(px > PACK_MAX ? alone(document.createElement('canvas'), size) : sheets[sheet].place(px, px), size, draw);
    cache.set(key, s);
  }
  return s;
};

/** 조금씩 달라지는 그림을 정해진 장수까지만 저장한다. 넘치면 가장 오래 쓰지 않은 그림판을 비우고 다시 쓴다. */
export class SpriteRing {
  private readonly kept = new Map<string, Sprite>();

  constructor(private readonly limit: number) {}

  get(key: string, size: number, draw: (g: G) => void): Sprite {
    const old = this.kept.get(key);
    const s = old ?? paint(alone(this.spare(), size), size, draw);
    this.kept.delete(key);
    this.kept.set(key, s);
    return s;
  }

  private spare(): HTMLCanvasElement {
    const [oldest] = this.kept;
    if (!oldest || this.kept.size < this.limit) return document.createElement('canvas');
    this.kept.delete(oldest[0]);
    return oldest[1].img;
  }
}

/** 그림을 정해진 네모에 맞춰 늘여 찍는다. */
export const place = (g: G, s: Sprite, x: number, y: number, w: number, h: number): void => g.drawImage(s.img, s.sx, s.sy, s.sw, s.sh, x, y, w, h);

export const stamp = (g: G, s: Sprite, x: number, y: number, scale = 1, alpha = 1): void => {
  const size = s.size * scale;
  const before = g.globalAlpha;
  g.globalAlpha = before * alpha;
  place(g, s, x - size / 2, y - size / 2, size, size);
  g.globalAlpha = before;
};

export const disc = (g: G, x: number, y: number, r: number, fill: string): void => {
  g.fillStyle = fill;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
};

export const oval = (g: G, x: number, y: number, rx: number, ry: number, fill: string, turn = 0): void => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, rx, ry, turn, 0, TAU);
  g.fill();
};

export const poly = (g: G, pts: readonly (readonly number[])[], fill: string | CanvasGradient): void => {
  g.fillStyle = fill;
  trace(g, pts);
  g.fill();
};

export const trace = (g: G, pts: readonly (readonly number[])[]): void => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
};

/** 같은 색의 투명한 끝. 색은 #rrggbb로 적는다. */
export const fading = (color: string): string => `${color}00`;

/** 가운데가 진하고 가장자리로 사라지는 빛 번짐을 그린다. */
export const paintHalo = (g: G, color: string, r: number): void => {
  const f = g.createRadialGradient(0, 0, 0, 0, 0, r);
  f.addColorStop(0, color);
  f.addColorStop(1, fading(color));
  g.fillStyle = f;
  g.fillRect(-r, -r, r * 2, r * 2);
};

export const halo = (color: string, r: number): Sprite => sprite(`halo:${color}:${r}`, r * 2, (g) => paintHalo(g, color, r), 'shots');

/** 미리 그려 두는 점의 반지름. 필요한 크기보다 한 단계 큰 것을 줄여 찍는다 */
const DOTS = [2, 4, 8, 16, 32];

/** 자주 찍는 동그란 점. 미리 그려 둔 그림을 쓰고, 아주 큰 것만 새로 그린다. */
export const dot = (g: G, x: number, y: number, r: number, color: string): void => {
  const base = DOTS.find((d) => d >= r);
  if (base === undefined) disc(g, x, y, r, color);
  else stamp(g, dotSprite(color, base), x, y, r / base);
};

const dotSprite = (color: string, r: number): Sprite => sprite(`dot:${color}:${r}`, r * 2 + 1, (g) => disc(g, 0, 0, r, color), 'shots');

/** 뾰족한 별의 꼭짓점. */
export const starPoints = (n: number, outer: number, inner: number): [number, number][] =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = (i * Math.PI) / n;
    const r = i % 2 ? inner : outer;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });

/** 한 조각: 모양과 색. */
export type Piece = [path: (g: G) => void, fill: string];

/** 조각들을 한 덩어리로 보고 바깥에만 테두리를 두른다. */
export const inked = (g: G, pieces: readonly Piece[], width: number, ink: string = look.ink): void => {
  g.strokeStyle = ink;
  g.lineWidth = width * 2;
  g.lineJoin = 'round';
  for (const [path] of pieces) {
    g.beginPath();
    path(g);
    g.stroke();
  }
  for (const [path, fill] of pieces) {
    g.fillStyle = fill;
    g.beginPath();
    path(g);
    g.fill();
  }
};

/** 그림의 실루엣만 한 색으로 칠한다(그림자, 번쩍임). */
export const silhouette = (key: string, s: Sprite, color: string): Sprite =>
  sprite(`flat:${color}:${key}`, s.size, (g) => {
    place(g, s, -s.size / 2, -s.size / 2, s.size, s.size);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color;
    g.fillRect(-s.size, -s.size, s.size * 2, s.size * 2);
  });
