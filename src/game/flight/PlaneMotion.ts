import { flight as cfg } from '../../config/flight.js';
import type { IntroDef } from '../../config/types.js';
import { clamp, lerp, type Vec2 } from '../../core/math.js';
import type { PlaneLook } from '../stage/StageFrame.js';

const easeOutBack = (t: number, over: number): number => 1 + (over + 1) * (t - 1) ** 3 + over * (t - 1) ** 2;

/** 비행기가 어떻게 보일지만 계산한다: 던져져 솟아오르기, 기울기, 진화 때 튀기, 추락. 규칙에는 손대지 않는다. */
export class PlaneMotion {
  private bank = 0;
  private climb = 0;
  private pop = 0;

  constructor(private readonly intro: IntroDef) {}

  /** 던진 순간부터의 진행도 0~1. 아직 손에 있으면 0보다 작다. */
  launchProgress(t: number): number {
    return (t - this.intro.releaseSec) / (this.intro.flySec - this.intro.releaseSec);
  }

  /** 던져진 비행기가 손에서 제자리까지 날아오르는 모습. */
  launch(t: number, rest: Vec2, height: number, model: string): PlaneLook {
    const u = clamp(this.launchProgress(t), 0, 1);
    const L = cfg.launch;
    const settle = (1 - u) ** 2;
    return {
      model,
      x: rest.x + L.fromX * settle,
      y: lerp(height * L.fromRatio, rest.y, easeOutBack(u, L.overshoot)),
      bank: 0, climb: -settle, roll: -L.roll * (1 - settle), lift: L.lift * settle, scale: lerp(1, L.scale, settle), visible: true,
    };
  }

  /** 손가락을 따라 움직인 만큼 기울인다. */
  lean(moved: Vec2, dt: number): void {
    const by = (v: number): number => (dt > 0 ? clamp(v / dt / cfg.fullLeanSpeed, -1, 1) : 0);
    const ease = Math.min(1, dt * cfg.leanEase);
    this.bank += (by(moved.x) - this.bank) * ease;
    this.climb += (by(-moved.y) - this.climb) * ease;
    this.pop = Math.max(0, this.pop - dt);
  }

  evolve(): void {
    this.pop = cfg.evolvePopSec;
  }

  fly(at: Vec2, model: string, visible: boolean): PlaneLook {
    const k = this.pop / cfg.evolvePopSec;
    return { model, x: at.x, y: at.y, bank: this.bank, climb: this.climb, roll: k * k * Math.PI * 2, lift: 0, scale: 1 + Math.sin(k * Math.PI) * cfg.evolvePopScale, visible };
  }

  /** 추락: 빙글빙글 돌며 땅으로 떨어진다. groundLift는 땅까지의 높이(음수). */
  crash(t: number, at: Vec2, model: string, groundLift: number): PlaneLook {
    const u = clamp(t / this.intro.crashSec, 0, 1);
    return { model, x: at.x + Math.sin(t * 5) * cfg.crash.driftX * u, y: at.y, bank: this.bank * (1 - u), climb: u, roll: t * cfg.crash.roll * (1 - u * 0.4), lift: groundLift * u * u, scale: lerp(1, cfg.crash.scale, u), visible: true };
  }
}
