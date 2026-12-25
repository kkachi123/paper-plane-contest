import { look } from '../../config/look.js';
import { planes, type P3, type PlaneDef } from '../../config/planes.js';
import { css, parse, type RGB } from '../scenery/Scenery.js';
import { faceNormal, planeFaces, unit } from './planeFaces.js';
import { silhouette, sprite, stamp, trace, type G, type Sprite } from './sprites.js';
import type { PlaneLook } from './StageFrame.js';

const SUN = unit([-0.62, 0.78, 0.1]);
/** 미리 그려 두는 그림의 크기(논리 px) */
const SPRITE = 120;
const P = look.plane;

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

/** 종이 색이 있으면 흰 부분을 그 색으로 물들인다. */
const panelsOf = (id: string, tint?: string): Panel[] => {
  const key = `${id}:${tint ?? ''}`;
  let list = panels.get(key);
  if (!list) {
    const t = parse(tint ?? '#ffffff');
    list = planeFaces(defOf(id)).map((f) => {
      const c = parse(f.color);
      return { points: f.points, rgb: [(c[0] * t[0]) / 255, (c[1] * t[1]) / 255, (c[2] * t[2]) / 255] };
    });
    panels.set(key, list);
  }
  return list;
};

/** 접힌 종이를 비스듬히 내려다본 각도로 펼쳐 그린다. 면마다 햇빛 방향으로 명암을 준다. */
const drawPlane = (g: G, id: string, scale: number, roll: number, pitch: number, tint?: string): void => {
  const [cr, sr, cp, sp] = [Math.cos(roll), Math.sin(roll), Math.cos(pitch), Math.sin(pitch)];
  const spin = ([x, y, z]: P3): P3 => {
    const [a, b] = [x * cr - y * sr, x * sr + y * cr];
    return [a, b * cp - z * sp, b * sp + z * cp];
  };
  // 늘 위에서 보므로 목록 순서(몸통 → 날개 → 덧댄 종이)대로 겹쳐 그리면 앞뒤가 맞는다
  const faces = panelsOf(id, tint)
    .map((f) => {
      const p = f.points.map(spin);
      return { flat: p.map((q) => [q[0] * scale, q[2] * scale]), rgb: f.rgb, n: faceNormal(p) };
    })
    .filter((f) => f.n[1] > 0.02);
  g.lineJoin = 'round';
  g.strokeStyle = look.ink;
  g.lineWidth = look.outline * 2;
  for (const f of faces) {
    trace(g, f.flat);
    g.stroke();
  }
  g.lineWidth = 0.4;
  for (const f of faces) {
    const lit = 0.76 + 0.3 * Math.max(0, f.n[0] * SUN[0] + f.n[1] * SUN[1] + f.n[2] * SUN[2]);
    g.fillStyle = g.strokeStyle = css([Math.min(255, f.rgb[0] * lit), Math.min(255, f.rgb[1] * lit), Math.min(255, f.rgb[2] * (lit * 0.8 + 0.2))]);
    trace(g, f.flat);
    g.fill();
    g.stroke();
  }
};

/** 한 자세로 미리 그려 둔 비행기. 여러 대를 한꺼번에 띄우거나 손에 들 때 쓴다. */
export const planeSprite = (id: string, tint?: string): Sprite => sprite(`plane:${id}:${tint ?? ''}`, SPRITE, (g) => drawPlane(g, id, 1, 0, P.pitch, tint));

/** 비행기와 그림자, 날개 끝 비행운, 로켓 불꽃. */
export class PlaneView {
  private readonly trail: { x: number; y: number }[] = [];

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

  /** 내 비행기. 기울기에 따라 접힌 면이 달라 보이게 매번 새로 그린다. */
  main(g: G, p: PlaneLook, time: number): void {
    const def = defOf(p.model);
    this.drawTrail(g, p, def, p.visible && p.lift === 0 && p.scale === 1);
    if (!p.visible) return;
    g.save();
    g.globalAlpha = p.alpha ?? 1;
    g.translate(p.x, p.y + Math.sin(time * 2.6) * 1.5);
    g.rotate(p.bank * P.bankTurn);
    const scale = P.scale * p.scale;
    this.flames(g, def, scale, time);
    drawPlane(g, p.model, scale, Math.sin(time * 1.7) * 0.07 + p.bank * P.bankRoll + p.roll, P.pitch - p.climb * P.climbPitch, p.tint);
    g.restore();
  }

  hide(): void {
    this.trail.length = 0;
  }

  private flames(g: G, def: PlaneDef, scale: number, time: number): void {
    for (const [x, , z] of def.flames ?? []) {
      for (const side of [-1, 1]) {
        const long = 1 + Math.sin(time * 47 + side) * 0.2;
        for (const [r, len, color] of [[5, 26, look.colors.flame], [2.8, 14, look.colors.flameCore]] as const) {
          g.fillStyle = color;
          trace(g, [[(x * side - r) * scale, z * scale], [(x * side + r) * scale, z * scale], [x * side * scale, (z + len * long) * scale]]);
          g.fill();
        }
      }
    }
  }

  private drawTrail(g: G, p: PlaneLook, def: PlaneDef, show: boolean): void {
    const t = this.trail;
    t.unshift({ x: p.x, y: p.y });
    t.length = Math.min(t.length, P.trail);
    if (!show) return;
    const tipX = def.tip[0] * P.scale;
    const tipY = def.tip[2] * P.scale;
    g.strokeStyle = '#ffffff';
    for (let i = 1; i < t.length; i++) {
      const left = 1 - i / P.trail;
      g.globalAlpha = 0.6 * left;
      g.lineWidth = 2.6 * left;
      g.beginPath();
      for (const side of [-1, 1]) {
        g.moveTo(t[i - 1].x + side * tipX, t[i - 1].y + tipY + (i - 1) * P.trailGap);
        g.lineTo(t[i].x + side * tipX, t[i].y + tipY + i * P.trailGap);
      }
      g.stroke();
    }
    g.globalAlpha = 1;
  }
}
