import { flight as cfg } from '../../config/flight.js';
import type { ActorSpot } from '../../config/layout.js';
import type { IntroDef } from '../../config/types.js';
import { poses, type PoseId } from '../character/poses.js';
import type { Actor } from '../stage/StageFrame.js';

/** 시작 연출의 캐릭터: 타이틀 자리에서 돌아서서 힘껏 던지고, 카메라가 비행기를 따라가면 아래로 멀어진다. */
export class Thrower {
  constructor(private readonly intro: IntroDef) {}

  /** 화면 밖으로 멀어지면 null. */
  at(t: number, home: ActorSpot, height: number, model: string): Actor | null {
    const { releaseSec } = this.intro;
    const held = t < releaseSec;
    const back = Math.min(1, t / releaseSec);
    const gone = Math.max(0, t - releaseSec);
    const y = home.y + height * cfg.stepBack * back * back * (3 - 2 * back) + gone * cfg.leaveSpeed + gone * gone * cfg.leaveAccel;
    if (y - home.size * 5 > height) return null;
    const id: PoseId = held ? 'windup' : gone < cfg.throwPoseSec ? 'throw' : 'watch';
    return { x: home.x, y, size: home.size, pose: poses[id](t), podium: true, ...(held ? { holding: model } : {}) };
  }
}
