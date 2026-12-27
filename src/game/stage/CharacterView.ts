import { character as c } from '../../config/character.js';
import type { HairId, Outfit } from '../../config/crowd.js';
import { look } from '../../config/look.js';
import type { ArmPose, Pose } from '../character/poses.js';
import { paintFace } from './faces.js';
import { planeSprite, wingSpan } from './PlaneView.js';
import { disc, inked, oval, stamp, TAU, type G, type Piece } from './sprites.js';
import type { Actor } from './StageFrame.js';
import { backArts, cutArts, faceArts, hatArts, type Place } from './wearArts.js';

type V3 = readonly [number, number, number];

const HEAD_Y = 2.42;
const HEAD = { rx: 1.1, ry: 0.97 };
const SHOULDER = { x: 0.6, y: 1.42 };
const ARM = 0.52;
/** 머리 반지름이 이보다 작으면(px) 얼굴을 간단히 그린다 */
const SIMPLE_BELOW = 22;

/** x, y, z 순서로 감긴 회전(자세 데이터와 같은 약속). */
const rotate = ([x, y, z]: V3, rx: number, ry: number, rz: number): V3 => {
  const [x1, y1] = [x * Math.cos(rz) - y * Math.sin(rz), x * Math.sin(rz) + y * Math.cos(rz)];
  const [x2, z2] = [x1 * Math.cos(ry) + z * Math.sin(ry), -x1 * Math.sin(ry) + z * Math.cos(ry)];
  return [x2, y1 * Math.cos(rx) - z2 * Math.sin(rx), y1 * Math.sin(rx) + z2 * Math.cos(rx)];
};
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

interface Point {
  x: number;
  y: number;
  /** 클수록 보는 사람에게 가깝다 */
  depth: number;
}

interface ArmLine {
  shoulder: Point;
  elbow: Point;
  hand: Point;
}

const line = (g: G, pts: Point[], w: number, color: string): void => {
  g.strokeStyle = color;
  g.lineWidth = w;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  g.stroke();
};

/** 2등신 캐릭터를 자세대로 그린다. 단위는 머리 반지름 = 1, 원점은 발. hero는 옷차림을 따로 정하지 않은 사람(주인공)의 옷. */
export const drawCharacter = (g: G, a: Actor, hero: Outfit): void => {
  const p = a.pose;
  const o = a.outfit ?? hero;
  const wide = 2 - p.squash;
  /** 몸 기준 좌표 → 화면 좌표(위가 음수) */
  const place = ([x, y, z]: V3): Point => {
    const [bx, by, bz] = rotate([x * wide, y * p.squash, z * wide], p.lean * Math.cos(p.turn), p.turn, p.tilt);
    const [cs, sn] = [Math.cos(c.viewTilt), Math.sin(c.viewTilt)];
    return { x: bx, y: -((by + p.hop) * cs - bz * sn), depth: bz * cs + by * sn };
  };
  const at: Place = (x, y, z) => place([x, y, z]);
  const cut = cutArts[o.cut ?? 'track'];
  const away = Math.cos(p.turn) < 0;
  const back = o.back && backArts[o.back.id];
  const worn = (): void => {
    if (away) cut.behind?.(g, at, o);
    if (back && o.back) back.draw(g, at, away, o.back.color);
    if (!away) cut.behind?.(g, at, o);
  };
  const arms = { right: armLine(p.right, 1, place), left: armLine(p.left, -1, place) };
  const middle = place([0, SHOULDER.y, 0]).depth;
  /** 머리 앞에 그리는 팔. 앞을 볼 때 비행기를 든 팔은 늘 앞에 두어, 손 없이 비행기만 떠 보이지 않게 한다 */
  const front = (l: ArmLine): boolean => (a.holding !== undefined && !away && l === arms.right) || (l.elbow.depth + l.hand.depth) / 2 > middle;

  g.save();
  g.translate(a.x, a.y);
  g.scale(a.size, a.size);
  if (a.podium) podium(g);
  else oval(g, 0, 0.02, 0.85, 0.24, 'rgba(13,42,51,.16)');
  // 등에 멘 것과 꼬리는 앞모습에서는 몸에 가려지고, 뒷모습에서는 몸을 가린다
  if (!away) worn();
  legs(g, p, o, place);
  for (const l of [arms.left, arms.right]) if (!front(l)) arm(g, l, o);
  torso(g, p, o, place);
  if (Math.cos(p.turn) > 0.2) {
    cut.front(g, at, o);
    if (o.back) back?.strap?.(g, at, o.back.color);
  }
  if (away) worn();
  head(g, p, o, place([0, HEAD_Y, 0]), a.size < SIMPLE_BELOW);
  if (a.holding) hold(g, arms.right.hand, a.holding, a.paper);
  for (const l of [arms.left, arms.right]) if (front(l)) arm(g, l, o);
  if (p.vSign) fingers(g, arms.right.hand, o);
  g.restore();
};

const armLine = (q: ArmPose, side: number, place: (v: V3) => Point): ArmLine => {
  const shoulder: V3 = [side * SHOULDER.x, SHOULDER.y, 0];
  const upper = (v: V3): V3 => add(shoulder, rotate(v, q.x, 0, q.out * side));
  const lower = rotate([0, -ARM - 0.12, 0], q.bend, 0, -q.inward * side);
  return { shoulder: place(shoulder), elbow: place(upper([0, -ARM, 0])), hand: place(upper(add([0, -ARM, 0], lower))) };
};

const arm = (g: G, l: ArmLine, o: Outfit): void => {
  const pts = [l.shoulder, l.elbow, l.hand];
  line(g, pts, 0.36 + c.outline * 2, look.ink);
  disc(g, l.hand.x, l.hand.y, 0.23 + c.outline, look.ink);
  line(g, pts, 0.36, o.suit);
  disc(g, l.hand.x, l.hand.y, 0.23, o.skin);
};

const legs = (g: G, p: Pose, o: Outfit, place: (v: V3) => Point): void => {
  for (const s of [-1, 1]) {
    const hip: V3 = [s * 0.3, 0.72, 0];
    const foot = place(add(hip, rotate([0, -0.58, 0.05], p.stride * s, 0, p.legs * s)));
    const top = place(hip);
    line(g, [top, foot], 0.44 + c.outline * 2, look.ink);
    oval(g, foot.x, foot.y + 0.05, 0.3 + c.outline, 0.22 + c.outline, look.ink);
    line(g, [top, foot], 0.44, o.suit);
    oval(g, foot.x, foot.y + 0.05, 0.3, 0.22, c.shoe);
  }
};

const torso = (g: G, p: Pose, o: Outfit, place: (v: V3) => Point): void => {
  const at = place([0, 1.12, 0]);
  inked(g, [[(k) => k.ellipse(at.x, at.y, 0.72 * (2 - p.squash), 0.7 * p.squash, -p.tilt, 0, TAU), o.suit]], c.outline);
};

/** 정수리 장식과 머리카락 덩어리. 새 머리 모양은 항목만 추가한다. */
const hairStyles: Record<HairId, (hair: string) => Piece[]> = {
  spiky: (hair) => [-0.42, 0, 0.42].map((a, i): Piece => [(k) => spike(k, a, i === 1 ? 0.42 : 0.32), hair]),
  bob: (hair) => [[(k) => k.ellipse(0, 0.16, 1.24, 1.06, 0, 0, TAU), hair]],
  buns: (hair) => [-1, 1].map((s): Piece => [(k) => k.arc(s * 0.86, -0.74, 0.4, 0, TAU), hair]),
  /** 상투: 정수리에 묶어 올린 머리 */
  topknot: (hair) => [[(k) => k.ellipse(0, -1.42, 0.27, 0.36, 0, 0, TAU), hair], [(k) => k.ellipse(0, -1.06, 0.34, 0.17, 0, 0, TAU), '#ff5d73']],
  /** 폭탄 머리: 머리보다 큰 뭉게구름 */
  afro: (hair) => Array.from({ length: 9 }, (_, i): Piece => {
    const a = Math.PI + (i / 8) * Math.PI;
    return [(k) => k.arc(Math.cos(a) * 1.08, -0.3 + Math.sin(a) * 0.92, 0.56, 0, TAU), hair];
  }),
  /** 각성 머리: 위로 크게 치솟은 불꽃 */
  blaze: (hair) => [-0.8, -0.42, 0.42, 0.8, 0].map((a): Piece => [(k) => spike(k, a, 1.05 - Math.abs(a) * 0.5, 0.36), hair]),
  /** 말총머리: 뒤로 높이 묶어 한쪽으로 늘어뜨린다 */
  ponytail: (hair) => [[(k) => k.ellipse(1.22, -0.62, 0.36, 0.86, -0.75, 0, TAU), hair], [(k) => k.arc(0.72, -1, 0.19, 0, TAU), '#ff5d73']],
  twintails: (hair) => [-1, 1].flatMap((s): Piece[] => [[(k) => k.ellipse(s * 1.46, 0.3, 0.34, 0.86, s * -0.28, 0, TAU), hair], [(k) => k.arc(s * 1.14, -0.42, 0.19, 0, TAU), '#ffd23f']]),
  /** 번개 머리: 지그재그로 솟은 세 줄기 */
  bolt: (hair) => [-0.62, 0, 0.62].map((x): Piece => [(k) => {
    const tall = x === 0 ? 1.15 : 0.8;
    for (const [i, [dx, dy]] of [[-0.3, 0], [-0.16, 0.55], [-0.36, 0.5], [0.12, 1], [0.04, 0.62], [0.28, 0.66], [0.3, 0]].entries()) {
      const at = [x * 1.1 + dx + x * dy * 0.4, -0.78 + Math.abs(x) * 0.2 - dy * tall] as const;
      if (i) k.lineTo(...at);
      else k.moveTo(...at);
    }
    k.closePath();
  }, hair]),
  short: (hair) => [[(k) => k.ellipse(0, -0.12, 1.14, 0.96, 0, 0, TAU), hair]],
};

const spike = (k: G, turn: number, tall: number, half = 0.24): void => {
  const at = (x: number, y: number): [number, number] => [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn)];
  k.moveTo(...at(-half, -0.86));
  k.lineTo(...at(0, -0.97 - tall));
  k.lineTo(...at(half, -0.86));
  k.closePath();
};

const head = (g: G, p: Pose, o: Outfit, at: Point, simple: boolean): void => {
  const yaw = p.turn + p.headTurn;
  const facing = Math.cos(yaw);
  const shift = Math.sin(yaw) * 0.85;
  const away = facing < 0.15;
  const cut = cutArts[o.cut ?? 'track'];
  const hat = o.hat && hatArts[o.hat];
  // 두건이 달린 옷은 머리카락 대신 옷 색으로 머리를 감싼다
  const hair = cut.hood ? o.suit : o.hair;
  g.save();
  g.translate(at.x, at.y);
  g.rotate(-(p.tilt + p.headTilt));
  // 머리띠 매듭은 뒤통수 쪽에서 휘날린다
  if (o.band && !away) knot(g, o.band, -1, -0.36);
  inked(g, [
    ...(cut.hood || hat?.covers ? [] : hairStyles[o.style](o.hair)),
    ...[-1, 1].map((s): Piece => [(k) => k.arc(s * 1.08, 0.12, 0.18, 0, TAU), o.skin]),
    [(k) => k.ellipse(0, 0, HEAD.rx, HEAD.ry, 0, 0, TAU), hair],
  ], c.outline);
  g.save();
  g.beginPath();
  g.ellipse(0, 0, HEAD.rx, HEAD.ry, 0, 0, TAU);
  g.clip();
  // 앞에서는 이마 아래로 얼굴이, 뒤에서는 목덜미만 보인다
  g.fillStyle = o.skin;
  const brow = away ? 0.62 : -0.46;
  g.beginPath();
  g.moveTo(-1.3, brow + 0.14);
  g.quadraticCurveTo(shift, brow - 0.14, 1.3, brow + 0.14);
  g.lineTo(1.3, 1.2);
  g.lineTo(-1.3, 1.2);
  g.fill();
  if (o.band) {
    g.strokeStyle = o.band;
    g.lineWidth = 0.25;
    g.beginPath();
    g.moveTo(-1.3, -0.5);
    g.quadraticCurveTo(0, away ? -0.52 : -0.34, 1.3, -0.5);
    g.stroke();
  }
  if (!away) {
    g.save();
    g.translate(shift, p.headNod * 1.2);
    g.scale(Math.min(1, facing + 0.1), 1);
    if (o.band && o.mark) disc(g, 0, -0.42, 0.13, o.mark);
    paintFace(g, p.face, simple);
    if (o.face) faceArts[o.face](g);
    g.restore();
  }
  g.restore();
  if (o.band && away) knot(g, o.band, 0, -0.44);
  cut.head?.(g, o, away);
  hat?.draw(g);
  g.restore();
};

const knot = (g: G, color: string, side: number, y: number): void => {
  const x = side * 1.06;
  const tails: Point[][] = side
    ? [[-0.5, -0.14], [-0.46, 0.22]].map(([dx, dy]) => [{ x, y, depth: 0 }, { x: x + dx, y: y + dy, depth: 0 }])
    : [[-0.3, 0.52], [0.26, 0.58]].map(([dx, dy]) => [{ x, y, depth: 0 }, { x: x + dx, y: y + dy, depth: 0 }]);
  for (const t of tails) line(g, t, 0.18 + c.outline * 1.6, look.ink);
  for (const t of tails) line(g, t, 0.18, color);
  disc(g, x, y, 0.15, color);
};

/** V. 팔이 어떻게 굽어 있든 손가락은 똑바로 선다. */
const fingers = (g: G, hand: Point, o: Outfit): void => {
  const tips = [-0.24, 0.24].map((dx): Point[] => [hand, { x: hand.x + dx, y: hand.y - 0.62, depth: 0 }]);
  for (const t of tips) line(g, t, 0.17 + c.outline * 1.8, look.ink);
  for (const t of tips) line(g, t, 0.17, o.skin);
  disc(g, hand.x, hand.y, 0.23, o.skin);
};

/** 비행기는 손을 따라다니되 늘 하늘 쪽을 향한다. */
const hold = (g: G, hand: Point, model: string, paper?: string): void => {
  g.save();
  const wide = Math.max(0, wingSpan(model) - c.heldWide.from);
  g.translate(hand.x + c.heldAt.x + wide * c.heldWide.x, hand.y + c.heldAt.y + wide * c.heldWide.y);
  g.rotate(c.heldAt.turn);
  stamp(g, planeSprite(model, paper), 0, 0, c.heldPlane);
  g.restore();
};

const podium = (g: G): void => {
  const tier = (r: number, top: number, tall: number, color: string): void =>
    inked(g, [[(k) => {
      k.moveTo(r, top);
      k.lineTo(r, top + tall);
      k.ellipse(0, top + tall, r, r * 0.24, 0, 0, Math.PI);
      k.lineTo(-r, top);
      k.ellipse(0, top, r, r * 0.24, 0, Math.PI, TAU);
    }, color]], c.outline * 0.8);
  tier(1.72, 0.62, 0.26, c.podium[2]);
  tier(1.56, 0.34, 0.26, c.podium[1]);
  tier(1.4, 0.02, 0.28, c.podium[0]);
};
