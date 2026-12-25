import type { IntroDef, WorldDef } from './types.js';

export const world: WorldDef = {
  width: 360,
  minHeight: 600,
  maxHeight: 800,
  flySpeed: 110,
  pxPerMeter: 10,
  maxDt: 1 / 20,
};

export const intro: IntroDef = {
  releaseSec: 0.75,
  flySec: 1.9,
  crashSec: 1.5,
};
