import type { FxDef } from '../../config/types.js';
import type { FxSystem } from './FxSystem.js';

/** 화면 위에서 흩날려 내려오는 색종이. 보스를 이겼을 때와 최고 기록을 세웠을 때 뿌린다. */
export const confetti = (fx: FxSystem, { confetti: c }: FxDef, width: number): void => {
  for (let i = 0; i < c.count; i++) {
    fx.add({ kind: 'scrap', x: Math.random() * width, y: -20 - Math.random() * 120, vx: (Math.random() - 0.5) * 160, vy: 260 + Math.random() * 420, size: c.size * (0.6 + Math.random() * 0.6), color: c.colors[i % c.colors.length], sec: c.sec * (0.7 + Math.random() * 0.3) });
  }
};
