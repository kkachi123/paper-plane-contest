import { clamp } from '../../core/math.js';

export type FaceId = 'serious' | 'shout' | 'think' | 'bright' | 'smile' | 'shock';
export type PoseId = 'ready' | 'windup' | 'throw' | 'watch' | 'cheer' | 'hype' | 'think' | 'gotIt' | 'victory' | 'shock' | 'tantrum' | 'spin' | 'topple' | 'early';

/** 팔 하나: 앞뒤(x, 음수면 앞으로 들어 올림), 좌우(z, 양수면 바깥), 팔꿈치 굽힘(음수면 앞으로), 팔꿈치 안쪽 굽힘. */
export interface ArmPose {
  x: number;
  out: number;
  bend: number;
  inward: number;
}

/** 한순간의 자세. 단위는 라디안과 캐릭터 단위(머리 반지름 = 1). */
export interface Pose {
  face: FaceId;
  hop: number;
  turn: number;
  lean: number;
  tilt: number;
  headTurn: number;
  headTilt: number;
  headNod: number;
  right: ArmPose;
  left: ArmPose;
  /** 다리 벌림과 앞뒤 흔들림 */
  legs: number;
  stride: number;
  /** 위아래로 눌리는 정도(1이 기본) */
  squash: number;
  vSign: boolean;
  mark: 'none' | 'dots' | 'bang';
}

const arm = (x = 0.1, out = 0.25, bend = -0.2, inward = 0): ArmPose => ({ x, out, bend, inward });

const base: Pose = {
  face: 'serious', hop: 0, turn: 0, lean: 0, tilt: 0, headTurn: 0, headTilt: 0, headNod: 0,
  right: arm(), left: arm(), legs: 0.12, stride: 0, squash: 1, vSign: false, mark: 'none',
};

const wave = (t: number, speed: number, phase = 0): number => Math.sin(t * speed + phase);
const BACK = Math.PI;
const SPIN_SEC = 0.9;

/** 자세 목록: 시간 → 자세. 새 연출은 항목만 추가한다. turn이 0이면 카메라를, π면 하늘을 바라본다. */
export const poses: Record<PoseId, (t: number) => Pose> = {
  /** 타이틀: 비행기를 치켜들고 진지하게 폼을 잡는다 */
  ready: (t) => ({ ...base, right: arm(-2.55 + wave(t, 2.2) * 0.08, 0.5, -0.25), left: arm(0.35, 0.95, -0.2, 1.7), headTilt: wave(t, 1.1) * 0.06, squash: 1 + wave(t, 2.2) * 0.015 }),
  windup: (t) => ({ ...base, face: 'shout', turn: BACK, lean: -0.32, right: arm(-3.5, 0.55, -0.35), left: arm(-1.5, 0.2, 0), stride: 0.5, squash: 0.94 + wave(t, 40) * 0.01 }),
  throw: () => ({ ...base, face: 'shout', turn: BACK, lean: 0.5, right: arm(-1.2, 0.05, 0), left: arm(1, 0.4, 0), stride: -0.6, hop: 0.12 }),
  watch: (t) => ({ ...base, face: 'shout', turn: BACK, right: arm(-2.7 + wave(t, 11) * 0.3, 0.5, -0.2), left: arm(-2.7 - wave(t, 11) * 0.3, 0.5, -0.2), hop: Math.abs(wave(t, 9)) * 0.35 }),
  /** 응원: 양팔을 번갈아 내지르며 통통 뛴다 */
  cheer: (t) => ({
    ...base, face: wave(t, 5) > -0.2 ? 'shout' : 'serious',
    right: arm(-2.2 + wave(t, 10) * 0.75, 0.35, -0.5 + wave(t, 10) * 0.45), left: arm(-2.2 - wave(t, 10) * 0.75, 0.35, -0.5 - wave(t, 10) * 0.45),
    hop: Math.abs(wave(t, 10)) * 0.22, tilt: wave(t, 5) * 0.1, headTilt: wave(t, 5, 0.6) * 0.16, squash: 1 + wave(t, 20) * 0.03,
  }),
  hype: (t) => ({
    ...base, face: 'bright', turn: wave(t, 6) * 0.45,
    right: arm(-2.9 + wave(t, 17) * 0.35, 0.45, -0.25), left: arm(-2.9 + wave(t, 17, 1.6) * 0.35, 0.45, -0.25),
    hop: Math.abs(wave(t, 12)) * 0.6, headTilt: wave(t, 12) * 0.22, legs: 0.3, stride: wave(t, 24) * 0.5, squash: 1 + wave(t, 24) * 0.05,
  }),
  /** 고민: 턱을 괴고 갸웃거린다 */
  think: (t) => ({ ...base, face: 'think', right: arm(-0.95, -0.12, -1.75), left: arm(-0.85, -0.05, -0.55, 1.35), headTilt: 0.2 + wave(t, 1.6) * 0.1, headNod: 0.06, headTurn: wave(t, 0.8) * 0.2, mark: 'dots' }),
  /** 알겠다: 손가락을 번쩍 들고 폴짝 */
  gotIt: (t) => ({ ...base, face: 'bright', right: arm(-2.95, 0.35, 0), left: arm(0.35, 0.95, -0.2, 1.7), hop: Math.max(0, Math.sin(Math.min(t * 7, Math.PI))) * 0.55, squash: 1 + Math.max(0, 0.12 - t * 0.4), mark: 'bang' }),
  /** 해냈다: 웃으며 V */
  victory: (t) => ({ ...base, face: 'smile', right: arm(-1.75, 0.75, -1.15, -0.35), left: arm(0.35, 0.95, -0.2, 1.7), headTilt: -0.16 + wave(t, 3) * 0.07, tilt: wave(t, 3) * 0.05, hop: Math.abs(wave(t, 3)) * 0.12, squash: 1 + wave(t, 6) * 0.02, vSign: true }),
  shock: (t) => ({ ...base, face: 'shock', right: arm(-2.5 + wave(t, 34) * 0.08, 0.35, -1.5, 0.4), left: arm(-2.5 - wave(t, 34) * 0.08, 0.35, -1.5, 0.4), tilt: wave(t, 38) * 0.03, hop: Math.max(0, 0.4 - t * 2), squash: 1.05 }),
  /** 떼쓰기: 발을 구르며 팔을 마구 휘두른다 */
  tantrum: (t) => ({ ...base, face: 'shout', right: arm(-2 + wave(t, 26) * 0.9, 0.5, -0.4), left: arm(-2 - wave(t, 26) * 0.9, 0.5, -0.4), stride: wave(t, 26) * 0.8, headTilt: wave(t, 26) * 0.12, hop: Math.abs(wave(t, 26)) * 0.1, squash: 1 + wave(t, 52) * 0.03 }),
  /** 두 바퀴 돌고 나서 비틀거린다 */
  spin: (t) => {
    const u = Math.min(1, t / SPIN_SEC);
    const dizzy = u < 1 ? 0 : wave(t - SPIN_SEC, 7);
    return { ...base, face: u < 1 ? 'bright' : 'shock', turn: (1 - (1 - u) ** 2) * Math.PI * 4, right: arm(0, 1.45 - dizzy * 0.4, 0), left: arm(0, 1.45 + dizzy * 0.4, 0), hop: Math.sin(u * Math.PI) * 0.5, tilt: dizzy * 0.16, headTilt: -dizzy * 0.25, legs: 0.3 };
  },
  /** 옆으로 넘어져 버둥거리다 일어난다 */
  topple: (t) => {
    const down = Math.min(1, t / 0.28) ** 2 * (1 - clamp((t - 1.3) / 0.3, 0, 1));
    const kick = down === 1 ? wave(t, 22) : 0;
    return { ...base, face: 'shock', tilt: down * 1.45, hop: down * 0.35, right: arm(kick * 0.4, 1.5, 0), left: arm(-kick * 0.4, 1.1, 0), stride: kick * 0.7, legs: 0.35 };
  },
  /** 얼떨결에 먼저 던지고 멀어지는 비행기를 바라본다 */
  early: (t) => (t < 0.35 ? poses.throw(t) : { ...poses.watch(t), hop: 0 }),
};
