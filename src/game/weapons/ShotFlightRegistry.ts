import { Registry } from '../../core/Registry.js';
import type { ShotFlightDef } from '../../config/types.js';
import { clamp, type Vec2 } from '../../core/math.js';
import type { Projectile, ProjectileSpec } from '../entities/Projectile.js';

export type Steer = NonNullable<ProjectileSpec['steer']>;

/** 쏜 뒤의 탄이 나는 법. 탄 하나를 쏠 때마다 불러서, 매 프레임 그 탄을 움직일 함수를 받는다. target은 지금 비행기의 자리로, 계속 바뀐다. */
export type ShotFlight = (def: ShotFlightDef, spec: ProjectileSpec, fire: (spec: ProjectileSpec) => void, target: Vec2) => Steer;

export class ShotFlightRegistry extends Registry<ShotFlight> {
  constructor() {
    super('shot flight');
  }
}

const RAD = Math.PI / 180;

const turn = (p: Projectile, angle: number): void => {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  [p.vx, p.vy] = [p.vx * c - p.vy * s, p.vx * s + p.vy * c];
};

/** 휘어 나가다가 straightSec 뒤에는 곧게 난다. 여러 발을 사방으로 쏘면 바람개비가 된다. */
const swirl: ShotFlight = ({ params: { turnDeg, straightSec } }) => {
  let age = 0;
  return (p, dt) => {
    age += dt;
    turn(p, turnDeg * RAD * Math.max(0, 1 - age / straightSec) * dt);
  };
};

/** 점점 느려지다가 turnSec에 멈추고, 온 길을 되짚어 돌아간다. */
const comeback: ShotFlight = ({ params: { turnSec } }, { vx, vy }) => {
  let age = 0;
  return (p, dt) => {
    age += dt;
    const pace = clamp(1 - age / turnSec, -1, 1);
    p.vx = vx * pace;
    p.vy = vy * pace;
  };
};

/** 느려지며 날다가 fuseSec에 터져 사방으로 count발이 퍼진다. */
const firework: ShotFlight = ({ params: { fuseSec, count, speed }, shape }, spec, fire) => {
  let age = 0;
  const scale = Math.hypot(spec.vx, spec.vy);
  const aim = Math.atan2(spec.vy, spec.vx);
  return (p, dt) => {
    age += dt;
    const pace = Math.max(0.15, 1 - (age / fuseSec) ** 2);
    p.vx = spec.vx * pace;
    p.vy = spec.vy * pace;
    if (age < fuseSec) return;
    p.alive = false;
    for (let i = 0; i < count; i++) {
      const a = aim + ((i + 0.5) / count) * Math.PI * 2;
      fire({ ...spec, x: p.x, y: p.y, vx: Math.cos(a) * scale * speed, vy: Math.sin(a) * scale * speed, shape: shape ?? spec.shape, steer: undefined });
    }
  };
};

/** 화면 양옆 벽에 times번까지 튕긴다. */
const bounce: ShotFlight = ({ params: { times, width } }) => {
  let left = times;
  return (p, dt) => {
    const next = p.x + p.vx * dt;
    if (left <= 0 || (next > p.radius && next < width - p.radius)) return;
    p.vx = -p.vx;
    left--;
  };
};

/** goSec 동안 날다가 waitSec 동안 멈추고, 같은 쪽으로 boost배 빠르게 다시 출발한다. */
const stopGo: ShotFlight = ({ params: { goSec, waitSec, boost } }, { vx, vy }) => {
  /** 멈춘 동안에도 어느 쪽으로 갈지 보이게 남겨 두는 빠르기 */
  const CREEP = 0.03;
  let age = 0;
  return (p, dt) => {
    age += dt;
    const pace = age < goSec ? Math.max(CREEP, 1 - (age / goSec) ** 3) : age < goSec + waitSec ? CREEP : boost;
    p.vx = vx * pace;
    p.vy = vy * pace;
  };
};

/** chaseSec 동안 비행기 쪽으로 조금씩 휘다가 그 뒤로는 곧게 난다. */
const chase: ShotFlight = ({ params: { turnDeg, chaseSec } }, _spec, _fire, target) => {
  let age = 0;
  return (p, dt) => {
    age += dt;
    if (age > chaseSec) return;
    const off = Math.atan2(target.y - p.y, target.x - p.x) - Math.atan2(p.vy, p.vx);
    const most = turnDeg * RAD * dt;
    turn(p, clamp(Math.atan2(Math.sin(off), Math.cos(off)), -most, most));
  };
};

/** 기본 나는 법 등록. 새 나는 법은 함수를 만들고 여기 한 줄 추가. */
export const registerShotFlights = (flights: ShotFlightRegistry): void => {
  flights.register('swirl', swirl).register('comeback', comeback).register('firework', firework).register('bounce', bounce).register('stopGo', stopGo).register('chase', chase);
};
