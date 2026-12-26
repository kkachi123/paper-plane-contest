import { glow, type FlairDef } from '../../config/flairs.js';
import { look } from '../../config/look.js';
import { planeParts } from '../../config/planeParts.js';
import { planes, type PlaneDef } from '../../config/planes.js';
import type { P3, PanelDef } from '../../config/planeShapes.js';
import type { Vec2 } from '../../core/math.js';
import { css, parse, type RGB } from '../scenery/Scenery.js';
import { faceNormal, planeFaces, unit } from './planeFaces.js';
import { addLoop, fading, halo, poly, silhouette, sprite, SpriteRing, stamp, trace, type G, type Sprite } from './sprites.js';
import type { PlaneLook } from './StageFrame.js';

const SUN = unit([-0.62, 0.78, 0.1]);
const P = look.plane;
const WHITE = '#ffffff';
const TRAIL = P.trailLook;

interface Panel {
  points: P3[];
  rgb: RGB;
}

const defs = new Map(planes.map((p) => [p.id, p]));
const panels = new Map<string, Panel[]>();

const defOf = (id: string): PlaneDef => {
  const def = defs.get(id);
  if (!def) throw new Error(`Unknown plane: '${id}'`);
  return def;
};

const shift = ([x, y, z]: P3, [dx, dy, dz]: P3): P3 => [x + dx, y + dy, z + dz];

/** 비행기 모형에 앞에서부터 count개의 부품을 제자리에 붙인다. */
const assembled = (def: PlaneDef, count: number): PanelDef[] => [
  ...def.panels,
  ...planeParts.slice(0, count).flatMap((part) => part.panels.map((p) => ({ ...p, points: p.points.map((q) => shift(q, def.mounts[part.mount])) }))),
];

/** 종이 색이 있으면 흰 부분을 그 색으로 물들인다. */
const panelsOf = (id: string, parts: number, tint?: string): Panel[] => {
  const key = `${id}:${parts}:${tint ?? ''}`;
  let list = panels.get(key);
  if (!list) {
    const t = parse(tint ?? '#ffffff');
    list = planeFaces(assembled(defOf(id), parts)).map((f) => {
      const c = parse(f.color);
      return { points: f.points, rgb: [(c[0] * t[0]) / 255, (c[1] * t[1]) / 255, (c[2] * t[2]) / 255] };
    });
    panels.set(key, list);
  }
  return list;
};

const reaches = new Map<string, number>();

/** 어느 쪽으로 기울여도 잘리지 않는 그림 한 장의 크기(모형 단위). 가장 먼 꼭짓점으로 정한다. */
const roomOf = (id: string, parts = 0): number => {
  const key = `${id}:${parts}`;
  let reach = reaches.get(key);
  if (reach === undefined) {
    reach = Math.max(...panelsOf(id, parts).flatMap((f) => f.points.map((p) => Math.hypot(...p))));
    reaches.set(key, reach);
  }
  return Math.ceil(reach + look.outline) * 2;
};

/** 접힌 종이를 비스듬히 내려다본 각도로 펼쳐 그린다. 면마다 햇빛 방향으로 명암을 준다. */
const drawPlane = (g: G, id: string, scale: number, roll: number, pitch: number, tint?: string, parts = 0): void => {
  const [cr, sr, cp, sp] = [Math.cos(roll), Math.sin(roll), Math.cos(pitch), Math.sin(pitch)];
  const spin = ([x, y, z]: P3): P3 => {
    const [a, b] = [x * cr - y * sr, x * sr + y * cr];
    return [a, b * cp - z * sp, b * sp + z * cp];
  };
  // 늘 위에서 보므로 목록 순서(몸통 → 날개 → 덧댄 종이)대로 겹쳐 그리면 앞뒤가 맞는다
  const faces = panelsOf(id, parts, tint)
    .map((f) => {
      const p = f.points.map(spin);
      return { flat: p.map((q) => [q[0] * scale, q[2] * scale]), rgb: f.rgb, n: faceNormal(p) };
    })
    .filter((f) => f.n[1] > 0.02);
  g.lineJoin = 'round';
  g.strokeStyle = look.ink;
  g.lineWidth = look.outline * 2;
  // 테두리는 한 색이라 모든 면을 한 번에 긋는다
  g.beginPath();
  for (const f of faces) addLoop(g, f.flat);
  g.stroke();
  g.lineWidth = 0.4;
  for (const f of faces) {
    const lit = 0.76 + 0.3 * Math.max(0, f.n[0] * SUN[0] + f.n[1] * SUN[1] + f.n[2] * SUN[2]);
    g.fillStyle = g.strokeStyle = css([Math.min(255, f.rgb[0] * lit), Math.min(255, f.rgb[1] * lit), Math.min(255, f.rgb[2] * (lit * 0.8 + 0.2))]);
    trace(g, f.flat);
    g.fill();
    g.stroke();
  }
};

/** 날개 끝까지의 폭(모형 단위). */
export const wingSpan = (id: string): number => defOf(id).tip[0];

/** 한 자세로 미리 그려 둔 비행기. 여러 대를 한꺼번에 띄우거나 손에 들 때 쓴다. */
export const planeSprite = (id: string, tint?: string): Sprite => sprite(`plane:${id}:${tint ?? ''}`, roomOf(id), (g) => drawPlane(g, id, 1, 0, P.pitch, tint));

/** 비행기와 그림자, 날개 끝 비행운, 로켓 불꽃, 레벨이 올라 붙은 부품. */
export class PlaneView {
  private readonly trail: { x: number; y: number }[] = [];
  private readonly poses = new SpriteRing(P.poses.keep);

  shadow(g: G, p: PlaneLook, scale: number, strength: number): void {
    // 땅에 가까울수록 그림자가 비행기 밑으로 모인다
    const high = Math.max(0, 1 + p.lift);
    const s = look.shadow;
    g.save();
    g.translate(p.x + s.x * high, p.y + s.y * high);
    g.scale(Math.max(0.2, Math.abs(Math.cos(p.roll))), 1);
    stamp(g, silhouette(`plane:${p.model}`, planeSprite(p.model), s.color), 0, 0, scale * p.scale * s.scale, s.alpha * strength * (p.alpha ?? 1));
    g.restore();
  }

  /** 다른 아이들의 비행기: 그려 둔 그림을 눕히고 돌린다. */
  small(g: G, p: PlaneLook): void {
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.bank * P.bankTurn + p.roll * 0.25);
    const flip = Math.cos(p.roll);
    g.scale(Math.abs(flip) < 0.15 ? 0.15 : flip, 1);
    stamp(g, planeSprite(p.model, p.tint), 0, 0, look.flock.scale * p.scale, look.flock.alpha * (p.alpha ?? 1));
    g.restore();
  }

  /** 내 비행기. 기울기에 따라 접힌 면이 달라 보인다. */
  main(g: G, p: PlaneLook, time: number): void {
    const def = defOf(p.model);
    this.drawTrail(g, p, def, p.visible && p.lift === 0 && p.scale === 1);
    if (!p.visible) return;
    g.save();
    g.globalAlpha = p.alpha ?? 1;
    g.translate(p.x, p.y + Math.sin(time * 2.6) * 1.5);
    g.rotate(p.bank * P.bankTurn);
    const scale = P.scale * p.scale;
    const parts = p.parts ?? 0;
    if (p.flair?.glow) stamp(g, halo(p.flair.glow, glow.r), 0, 0, p.scale * (1 + Math.sin(time * glow.speed) * glow.breath), glow.alpha);
    this.ribbons(g, def, parts, scale, time, p.bank);
    this.flames(g, def, parts, scale, time, p.flair?.flame);
    const roll = Math.sin(time * 1.7) * 0.07 + p.bank * P.bankRoll + p.roll;
    const pitch = P.pitch - p.climb * P.climbPitch;
    if (p.scale === 1) stamp(g, this.posed(p, parts, roll, pitch), 0, 0);
    else drawPlane(g, p.model, scale, roll, pitch, p.tint, parts);
    g.restore();
  }

  /** 비슷한 각도는 그려 둔 그림을 다시 쓴다. 부품이 많을수록 새로 그리는 값이 비싸다. */
  private posed(p: PlaneLook, parts: number, roll: number, pitch: number): Sprite {
    const { rollStep, pitchStep } = P.poses;
    const [r, t] = [Math.round(roll / rollStep), Math.round(pitch / pitchStep)];
    return this.poses.get(`${p.model}:${p.tint ?? ''}:${parts}:${r}:${t}`, roomOf(p.model, parts) * P.scale, (g) => drawPlane(g, p.model, P.scale, r * rollStep, t * pitchStep, p.tint, parts));
  }

  hide(): void {
    this.trail.length = 0;
  }

  /** 꼬리에서 물결치는 리본. 기울면 반대쪽으로 쏠린다. */
  private ribbons(g: G, def: PlaneDef, parts: number, scale: number, time: number, bank: number): void {
    const R = P.ribbon;
    g.lineCap = g.lineJoin = 'round';
    for (const part of planeParts.slice(0, parts)) {
      const [x0, , z0] = def.mounts[part.mount];
      part.ribbons?.forEach((color, i, all) => {
        const side = i - (all.length - 1) / 2;
        g.beginPath();
        for (let k = 0; k <= R.points; k++) {
          const u = k / R.points;
          const x = x0 + side * (R.gap + u * R.spread) + Math.sin(time * R.speed - u * R.waves + i) * R.wave * u - bank * R.drift * u;
          g.lineTo(x * scale, (z0 + u * R.length) * scale);
        }
        g.strokeStyle = look.ink;
        g.lineWidth = (R.width + look.outline) * scale;
        g.stroke();
        g.strokeStyle = color;
        g.lineWidth = R.width * scale;
        g.stroke();
      });
    }
  }

  private flames(g: G, def: PlaneDef, parts: number, scale: number, time: number, flame?: FlairDef['flame']): void {
    const extra = planeParts.slice(0, parts).flatMap((part) => (part.flames ?? []).map((f) => shift(f, def.mounts[part.mount])));
    const { scale: big = 1, color = look.colors.flame, core = look.colors.flameCore } = flame ?? {};
    const wide = Math.sqrt(big);
    for (const [x, , z] of [...(def.flames ?? []), ...(flame ? def.nozzles ?? [] : []), ...extra]) {
      for (const side of [-1, 1]) {
        const long = 1 + Math.sin(time * 47 + side) * 0.2;
        for (const [r, len, fill] of [[5 * wide, 26 * big, color], [2.8 * wide, 14 * big, core]] as const) {
          g.fillStyle = fill;
          trace(g, [[(x * side - r) * scale, z * scale], [(x * side + r) * scale, z * scale], [x * side * scale, (z + len * long) * scale]]);
          g.fill();
        }
      }
    }
  }

  /** 날개 끝 비행운. 능력을 키우면 길고 굵어지고, 색 띠 가운데에 흰 줄이 들어간다. */
  private drawTrail(g: G, p: PlaneLook, def: PlaneDef, show: boolean): void {
    const t = this.trail;
    const { width, long, color } = p.flair?.trail ?? { width: 1, long: 1, color: WHITE };
    t.unshift({ x: p.x, y: p.y });
    t.length = Math.min(t.length, Math.round(P.trail * long));
    if (!show || t.length < 3) return;
    // 아래로 빠르게 움직여도 비행운이 앞으로 뻗지 않게, 늘 앞 점보다 뒤에 둔다
    let y = -Infinity;
    const line = t.map((q, i) => ({ x: q.x, y: (y = Math.max(y + 1, q.y + def.tip[2] * P.scale + i * P.trailGap)) }));
    this.streak(g, line, def.tip[0] * P.scale, color, TRAIL.wide * width, p.flair?.trail ? TRAIL.strong : TRAIL.plain);
    if (p.flair?.trail) this.streak(g, line, def.tip[0] * P.scale, WHITE, TRAIL.core * width, TRAIL.strong);
  }

  /** 뒤로 갈수록 가늘어지고 사라지는 띠를 양쪽 날개 끝에 하나씩 그린다. */
  private streak(g: G, line: readonly Vec2[], tipX: number, color: string, wide: number, alpha: number): void {
    const last = line.length - 1;
    const fade = g.createLinearGradient(line[0].x, line[0].y, line[last].x, line[last].y);
    fade.addColorStop(0, color);
    fade.addColorStop(1, fading(color));
    const edge = (side: number): number[][] =>
      line.map((q, i) => {
        const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(last, i + 1)]];
        const k = ((side * wide) / 2) * (1 - i / last) / (Math.hypot(b.x - a.x, b.y - a.y) || 1);
        return [q.x - (b.y - a.y) * k, q.y + (b.x - a.x) * k];
      });
    const shape = [...edge(1), ...edge(-1).reverse()];
    g.globalAlpha = alpha;
    for (const side of [-1, 1]) {
      g.save();
      g.translate(side * tipX, 0);
      poly(g, shape, fade);
      g.restore();
    }
    g.globalAlpha = 1;
  }
}
