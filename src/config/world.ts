import type { IntroDef, WorldDef } from './types.js';

export const world: WorldDef = {
  width: 360,
  minHeight: 600,
  maxHeight: 800,
  flySpeed: 110,
  pxPerMeter: 10,
  maxDt: 1 / 20,
  countdownSec: 3,
};

export const intro: IntroDef = {
  releaseSec: 0.75,
  throwPoseSec: 0.3,
  flySec: 2.1,
  crashSec: 1.5,
};
