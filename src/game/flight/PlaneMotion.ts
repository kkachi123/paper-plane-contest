import { flight as cfg } from '../../config/flight.js';
import type { IntroDef } from '../../config/types.js';
import { clamp, lerp, type Vec2 } from '../../core/math.js';
import type { PlaneLook } from '../stage/StageFrame.js';

/** 비행기가 어떻게 보일지만 계산한다: 던져져 솟아오르기, 기울기, 진화 때 튀기, 추락. 규칙에는 손대지 않는다. */
export class PlaneMotion {
  private bank = 0;
  private climb = 0;
  private pop = 0;
  private recoil = 0;
  private push = 0;
  private stalled = 0;

  constructor(private readonly intro: IntroDef) {}

  /** 던진 순간부터의 진행도 0~1. 아직 손에 있으면 0보다 작다. */
  launchProgress(t: number): number {
    return (t - this.intro.releaseSec) / (this.intro.flySec - this.intro.releaseSec);
  }

  /** 던져진 비행기가 손(from)에서 솟구쳤다가 제자리(rest)로 오는 모습. */
  launch(t: number, from: Vec2, rest: Vec2, model: string): PlaneLook {
    const u = clamp(this.launchProgress(t), 0, 1);
    const L = cfg.launch;
    const arc = Math.sin(u * Math.PI);
    const k = u * u * (3 - 2 * u);
    return {
      model,
      x: lerp(from.x, rest.x, k),
      y: lerp(from.y, rest.y, k) - arc * L.rise,
      bank: 0, climb: 1 - k, roll: -L.roll * (1 - (1 - u) ** 2), lift: 0, scale: 1 + arc * L.grow, visible: true,
    };
  }

  /** 손가락을 따라 움직인 만큼 기울인다. */
  lean(moved: Vec2, dt: number): void {
    const by = (v: number): number => (dt > 0 ? clamp(v / dt / cfg.fullLeanSpeed, -1, 1) : 0);
    const ease = Math.min(1, dt * cfg.leanEase);
    this.bank += (by(moved.x) - this.bank) * ease;
    this.climb += (by(-moved.y) - this.climb) * ease;
    this.pop = Math.max(0, this.pop - dt);
    this.push = Math.max(0, this.push - dt / cfg.thrust.sec);
    this.stalled = Math.max(0, this.stalled - dt / cfg.stall.sec);
    this.recoil = Math.max(0, this.recoil - dt * cfg.recoil.back);
  }

  /** 쏠 때마다 살짝 뒤로 밀린다. */
  kick(): void {
    this.recoil = cfg.recoil.px;
  }

  /** 앞으로 치고 나갔다가 제자리로 돌아온다. */
  thrust(): void {
    this.push = 1;
  }

  /** 덜컥하며 뒤로 밀렸다가 돌아온다. */
  stall(): void {
    this.push = 0;
    this.stalled = 1;
  }

  evolve(): void {
    this.pop = cfg.evolvePopSec;
  }

  fly(at: Vec2, model: string, alpha: number): PlaneLook {
    const k = this.pop / cfg.evolvePopSec;
    // 빨리 나갔다가 천천히 돌아온다
    const ahead = Math.sin(Math.sqrt(1 - this.push) * Math.PI);
    const behind = Math.sin(this.stalled ** 2 * Math.PI) * cfg.stall.px;
    const jolt = Math.sin(this.stalled * cfg.stall.shakeSpeed) * cfg.stall.shake * this.stalled;
    return { model, x: at.x + jolt, y: at.y + this.recoil + behind - ahead * cfg.thrust.px, bank: this.bank, climb: this.climb, roll: k * k * Math.PI * 2, lift: 0, scale: 1 + Math.sin(k * Math.PI) * cfg.evolvePopScale + ahead * cfg.thrust.grow, visible: true, alpha };
  }

  /** 추락: 빙글빙글 돌며 땅으로 떨어진다. */
  crash(t: number, at: Vec2, model: string): PlaneLook {
    const u = clamp(t / this.intro.crashSec, 0, 1);
    return { model, x: at.x + Math.sin(t * 5) * cfg.crash.driftX * u, y: at.y, bank: this.bank * (1 - u), climb: u, roll: t * cfg.crash.roll * (1 - u * 0.4), lift: -u * u, scale: lerp(1, cfg.crash.scale, u), visible: true };
  }
}
