import type { ShotDef } from '../../config/types.js';
import type { Projectile } from '../entities/Projectile.js';
import { boomerang, gale } from './figures/blade.js';
import { missile, spear } from './figures/dart.js';
import { crystal, flake } from './figures/ice.js';
import { orb } from './figures/orb.js';
import { balloon, fleet, slash, sword } from './figures/paper.js';
import { cloud, hail } from './figures/sky.js';
import { tornado } from './figures/tornado.js';
import type { G } from './sprites.js';

/** 탄 하나를 그린다. 원점은 탄 한가운데이고, 옅은 정도(globalAlpha)는 미리 정해져 있어 곱해서 쓴다. */
export type Figure = (g: G, p: Projectile, def: ShotDef) => void;

/** 빛줄기로 그리지 않는 내 탄. 새 물건은 figures/에 그림을 만들고 여기에 추가한다. 테두리(ink)는 두르지 않는다. */
export const figures: Record<string, Figure> = { orb, missile, spear, crystal, flake, blade: boomerang, gale, tornado, hail, cloud, slash, balloon, fleet, sword };

export const figureOf = (id: string): Figure => {
  const draw = figures[id];
  if (!draw) throw new Error(`Unknown shot figure: '${id}'`);
  return draw;
};
