import type { ShowKind } from '../../config/types.js';
import { halo, inked, stamp, type G } from '../stage/sprites.js';
import type { ActState, EnhanceAct } from './IEnhanceAct.js';
import { at, box, drawPart, drawPlane, LINE, ramp, shape, snap, type PartDef } from './parts.js';

/** 비행기를 화면에서보다 크게 보여 주는 배율 */
const PLANE = 1.7;
const PAPER = '#ffffff';
const BACK = '#e3ecf6';

const mix = (a: readonly [number, number], b: readonly [number, number], u: number): [number, number] => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];

/** 성공하면 한 번 커졌다 돌아온다. */
const pop = ({ after, success }: ActState): number => (success ? 1 + 0.35 * Math.sin(Math.min(1, after * 3.2) * Math.PI) : 1);

/** 종이 한 장이 세 번 접혀 비행기가 된다. 실패하면 구깃구깃 뭉쳐진다. */
const fold: EnhanceAct = (g, s) => {
  const { t } = s;
  if (s.success === false) {
    const u = snap(ramp(s.after, 0, 0.25));
    const r = 58 - u * 22;
    at(g, 0, u * 14, u * 0.6, 1, 1, () => {
      const lump = (k: number, i: number): [number, number] => [Math.cos((i / 9) * Math.PI * 2) * r * k * (0.82 + ((i * 7) % 5) * 0.08), Math.sin((i / 9) * Math.PI * 2) * r * k * (0.82 + ((i * 7) % 5) * 0.08)];
      inked(g, [[shape(...Array.from({ length: 9 }, (_, i) => lump(1, i))), PAPER], [shape(lump(0.9, 1), lump(0.3, 4), lump(0.8, 3)), BACK], [shape(lump(0.9, 5), lump(0.2, 1), lump(0.85, 7)), BACK]], LINE);
    });
    return;
  }
  const done = ramp(t, 0.8, 0.16);
  if (done >= 0.5) {
    const press = Math.sin(ramp(t, 1.02, 0.18) * Math.PI) * 0.3;
    drawPlane(g, s.plane, PLANE * pop(s), (done - 0.5) * 2 * (1 + press), 1 - press);
    return;
  }
  const a = snap(ramp(t, 0.18, 0.16));
  const b = snap(ramp(t, 0.5, 0.16));
  const enter = snap(ramp(t, 0, 0.14));
  at(g, 0, (1 - enter) * 60, 0, enter * (1 - done * 1.8), enter, () => {
    for (const side of [-1, 1]) {
      const m = (x: number, y: number): [number, number] => [x * side, y];
      // 바깥 모서리가 가운데 금으로 넘어온다: 첫 번째는 위쪽 귀, 두 번째는 옆면 전체
      const edge = b > 0 ? ([m(0, -76), m(28, 70), m(0, 70)] as const) : ([m(0, -76), mix(m(55, -76), m(55, -21), a), m(55, 70), m(0, 70)] as const);
      const flap = b > 0 ? ([m(0, -76), mix(m(55, -21), m(2, 12), b), mix(m(55, 70), m(4, 62), b), m(28, 70)] as const) : ([m(0, -76), m(55, -21), mix(m(55, -76), m(0, -21), a)] as const);
      inked(g, [[shape(...edge), PAPER], [shape(...flap), BACK]], LINE);
    }
  });
};

/** 모루 위의 종이비행기를 망치로 세 번 두들긴다. */
const HITS = [0.4, 0.86, 1.36];
const hammer: EnhanceAct = (g, s) => {
  const last = HITS.reduce((best, h) => (s.t >= h ? h : best), -9);
  const squash = Math.max(0, 1 - (s.t - last) * 6);
  inked(g, [[shape([-34, 92], [34, 92], [46, 118], [-46, 118]), '#7d8ca3'], [shape([-86, 50], [70, 50], [70, 74], [30, 92], [-30, 92], [-44, 74]), '#9fb0c6'], [box(-86, 50, 156, 9, 2), '#c6d3e2']], LINE);
  const flat = s.success === false ? snap(ramp(s.after, 0, 0.16)) : 0;
  at(g, 0, 22 + flat * 26, 0, 1, 1, () => drawPlane(g, s.plane, PLANE * pop(s), 1 + squash * 0.35 + flat * 0.5, 1 - squash * 0.45 - flat * 0.84));
  // 다음 타격까지 들었다가 내리친다. 마지막 타격 뒤에는 들어 올린 채 기다린다
  const next = HITS.find((h) => h > s.t);
  const lift = next === undefined ? snap(ramp(s.t, HITS[2] + 0.06, 0.25)) : 1 - ramp(s.t, next - 0.1, 0.1) ** 2;
  // 실패하면 한 번 더 내리쳤다가 천천히 들어 납작해진 비행기를 보여 준다
  const smash = flat > 0 ? Math.max(1 - flat, snap(ramp(s.after, 0.3, 0.4))) : lift;
  at(g, 118, 40, smash * 1.15 - 0.1, 1, 1, () => inked(g, [[box(-116, -13, 120, 14, 6), '#c98f5a'], [box(-150, -44, 46, 72, 8), '#5f7088'], [box(-150, -44, 46, 14, 6), '#8496ae']], LINE));
};

const PARTS: PartDef[] = [
  { art: 'booster', x: 0, y: 62, scale: 1.1, from: [0, 420], lands: 0.45 },
  { art: 'wing', x: 26, y: 6, scale: 1.45, from: [320, -80], lands: 0.85 },
  { art: 'wing', x: -26, y: 6, scale: 1.45, flip: true, from: [-320, -80], lands: 1.25 },
  { art: 'nose', x: 0, y: -52, scale: 1.05, from: [0, -420], lands: 1.8 },
];

/** 끝없이 붙는 부품들. 뒤로 갈수록 커져서 화면을 덮는다 */
const FUSION: PartDef[] = [
  { art: 'booster', x: 44, y: 78, scale: 1.4, from: [120, 460], lands: 0.4 },
  { art: 'booster', x: -44, y: 78, scale: 1.4, from: [-120, 460], lands: 0.4 },
  { art: 'wing', x: 30, y: 4, scale: 2.1, from: [360, -60], lands: 0.7 },
  { art: 'wing', x: -30, y: 4, scale: 2.1, flip: true, from: [-360, -60], lands: 0.7 },
  { art: 'cannon', x: 62, y: -40, scale: 1.5, turn: 0.12, from: [300, -300], lands: 0.96 },
  { art: 'cannon', x: -62, y: -40, scale: 1.5, turn: -0.12, from: [-300, -300], lands: 0.96 },
  { art: 'nose', x: 0, y: -66, scale: 1.4, from: [0, -460], lands: 1.2 },
  { art: 'booster', x: 0, y: 112, scale: 2, from: [0, 500], lands: 1.6 },
  { art: 'wing', x: 88, y: 34, scale: 2.5, turn: 0.5, from: [400, 200], lands: 1.95 },
  { art: 'wing', x: -88, y: 34, scale: 2.5, turn: -0.5, flip: true, from: [-400, 200], lands: 1.95 },
  { art: 'cannon', x: 118, y: -52, scale: 2.3, turn: 0.3, from: [400, -300], lands: 2.3 },
  { art: 'cannon', x: -118, y: -52, scale: 2.3, turn: -0.3, from: [-400, -300], lands: 2.3 },
  { art: 'shield', x: 0, y: 18, scale: 1.25, from: [0, 500], lands: 2.65 },
  { art: 'crown', x: 0, y: -138, scale: 1.7, from: [0, -400], lands: 2.65 },
];

/** 부품을 붙여 가는 연출. behind개까지는 비행기 뒤에 깔린다. */
const assemble = (list: readonly PartDef[], behind: number, zoom: number): EnhanceAct => (g, s) => {
  const fallen = s.success === false ? s.after : 0;
  const k = pop(s) * zoom;
  if (s.success) stamp(g, halo('#ffd76a', 24), 0, 0, 9 * k, 0.8);
  g.save();
  g.scale(k, k);
  g.globalAlpha = Math.max(0, 1 - Math.max(0, fallen - 0.6) * 2);
  for (const p of list.slice(0, behind)) drawPart(g, p, s.t, fallen);
  g.globalAlpha = 1;
  drawPlane(g, s.plane, PLANE);
  g.globalAlpha = Math.max(0, 1 - Math.max(0, fallen - 0.6) * 2);
  for (const p of list.slice(behind)) drawPart(g, p, s.t, fallen);
  g.restore();
  flames(g, list, s, k);
};

/** 합체가 끝나면 부스터가 불을 뿜는다. */
const flames = (g: G, list: readonly PartDef[], s: ActState, k: number): void => {
  if (!s.success) return;
  for (const p of list) {
    if (p.art !== 'booster') continue;
    const y = (p.y + 44 * p.scale) * k;
    const long = (26 + Math.sin(s.after * 50 + p.x) * 7) * p.scale * k;
    for (const [w, h, color] of [[13, 1, '#ff9a2e'], [7, 0.6, '#fff2b0']] as const) {
      g.fillStyle = color;
      g.beginPath();
      shape([p.x * k - w * p.scale * k, y], [p.x * k + w * p.scale * k, y], [p.x * k, y + long * h])(g);
      g.fill();
    }
  }
};

/** 연출 목록. 새 연출은 여기에 추가한다. */
export const acts: Record<ShowKind, EnhanceAct> = {
  fold,
  hammer,
  parts: assemble(PARTS, 3, 1),
  fusion: assemble(FUSION, 12, 0.86),
};
