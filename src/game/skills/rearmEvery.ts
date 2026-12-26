import type { Projectile } from '../entities/Projectile.js';

/** sec초마다 이미 맞힌 적을 다시 때릴 수 있게 한다(닿아 있는 동안 계속 때리는 탄). */
export const rearmEvery = (sec: number): ((p: Projectile, dt: number) => void) => {
  let left = sec;
  return (p, dt) => {
    left -= dt;
    if (left > 0) return;
    left += sec;
    p.rearm();
  };
};
