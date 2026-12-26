import { look } from '../../../config/look.js';
import type { ShotDef } from '../../../config/types.js';
import type { Projectile } from '../../entities/Projectile.js';
import { fading, poly, sprite, stamp, TAU, type G, type Sprite } from '../sprites.js';

const F = look.funnel;
/** 띠 하나를 잇는 점과 몸통을 나눠 칠하는 층의 수 */
const JOINTS = 30;
const SLICES = 30;

/** 위에서부터 v(0~1)만큼 내려온 곳의 반폭. 위가 넓고 아래가 뾰족하다 */
const half = (v: number): number => 1.15 - 0.95 * v ** 0.8;
/** 아래로 갈수록 휘어지는 가운데 줄 */
const middle = (v: number): number => Math.sin(v * 2.6) * 0.14;
const height = (v: number): number => -1.2 + v * 2.45;

/** 비치는 몸통. 가장자리가 진해서 둥글게 말린 것처럼 보이고, 위아래 끝은 스르르 사라진다 */
const body = (g: G, color: string, light: string): void => {
  const across = g.createLinearGradient(-1.15, 0, 1.15, 0);
  for (const [at, c] of [[0, `${color}aa`], [0.32, `${light}88`], [0.6, `${light}55`], [1, `${color}aa`]] as const) across.addColorStop(at, c);
  for (let i = 0; i < SLICES; i++) {
    const v = (i + 0.5) / SLICES;
    g.globalAlpha = Math.min(1, v * 5, (1 - v) * 3);
    g.fillStyle = across;
    g.fillRect(middle(v) - half(v), height(v) - 1.23 / SLICES, half(v) * 2, 2.46 / SLICES);
  }
  g.globalAlpha = 1;
};

/** 몸통을 감고 오르는 바람 띠. 뒤쪽은 옅고 앞쪽은 진하며, 양 끝이 뾰족하다 */
const band = (g: G, v: number, turn: number, front: boolean, color: string, light: string): void => {
  const at = (i: number): { x: number; y: number; thick: number; near: boolean } => {
    const u = i / JOINTS;
    const a = turn + u * F.bandArc;
    const lift = Math.min(1, Math.max(0, v - u * 0.1));
    return { x: middle(lift) + Math.cos(a) * half(lift) * 1.04, y: height(lift) + Math.sin(a) * half(lift) * F.squash, thick: Math.sin(u * Math.PI) * F.bandWidth * (1 - v * 0.35), near: Math.sin(a) > 0 };
  };
  const all = Array.from({ length: JOINTS + 1 }, (_, i) => at(i));
  // 앞과 뒤로 나뉜 구간마다 한 덩어리로 칠해야 마디가 보이지 않는다
  for (let from = 0; from < all.length; from++) {
    if (all[from].near !== front) continue;
    let to = from;
    while (to + 1 < all.length && all[to + 1].near === front) to++;
    const run = all.slice(Math.max(0, from - 1), to + 2);
    for (const [w, c, alpha] of front ? ([[1, color, 0.75], [0.5, light, 1]] as const) : ([[0.7, color, 0.42]] as const)) {
      g.globalAlpha = alpha;
      poly(g, [...run.map((q) => [q.x, q.y - (q.thick * w) / 2]), ...run.reverse().map((q) => [q.x, q.y + (q.thick * w) / 2])], c);
      run.reverse();
    }
    from = to;
  }
  g.globalAlpha = 1;
};

/** 한 바퀴의 몇 번째 그림인지. 줄기 두 가닥이 마주 보고 돌아 반 바퀴면 처음 그림으로 이어진다 */
const frame = (r: number, k: number, { color, light }: ShotDef): Sprite =>
  sprite(`tornado:${color}:${r}:${k}`, r * 3.1, (g) => {
    g.scale(r, r);
    const mist = g.createRadialGradient(0, 0, 0.2, 0, 0, 1.5);
    mist.addColorStop(0, `${color}55`);
    mist.addColorStop(1, fading(color));
    g.fillStyle = mist;
    g.fillRect(-1.5, -1.5, 3, 3);
    const spin = (k / F.frames) * Math.PI;
    const all = (front: boolean): void => {
      for (let i = 0; i < F.bands; i++) for (const arm of [0, Math.PI]) band(g, (i + 0.5) / F.bands, spin + arm + i * 0.95, front, color, light);
    };
    all(false);
    body(g, color, light);
    all(true);
  });

/** 비치는 바람 줄기가 감아 돌고 종잇조각이 빨려 올라가는 회오리. 나아가는 쪽으로 기운다. */
export const tornado = (g: G, p: Projectile, def: ShotDef): void => {
  const r = Math.round(p.radius);
  g.transform(1, 0, -p.vx * F.lean, 1, 0, 0);
  stamp(g, frame(r, Math.floor(p.travelled * F.turnPerPx) % F.frames, def), 0, 0);
  const base = g.globalAlpha;
  for (let i = 0; i < F.scraps; i++) {
    const u = (p.travelled * F.rise + i / F.scraps) % 1;
    const a = p.travelled * F.scrapTurn + (i * TAU) / 2.6;
    const v = 1 - u;
    const near = Math.sin(a);
    const size = r * (0.13 + 0.04 * near);
    g.save();
    g.globalAlpha = base * Math.sin(u * Math.PI) * (near > 0 ? 1 : 0.4);
    g.translate((middle(v) + Math.cos(a) * half(v) * 1.2) * r, (height(v) + near * half(v) * F.squash) * r);
    g.rotate(a * 2);
    g.fillStyle = F.colors[i % F.colors.length];
    g.fillRect(-size, -size * 0.7, size * 2, size * 1.4);
    g.restore();
  }
};
