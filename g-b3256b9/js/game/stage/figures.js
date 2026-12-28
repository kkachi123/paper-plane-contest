import { boomerang, gale } from './figures/blade.js';
import { missile, spear } from './figures/dart.js';
import { crystal, flake } from './figures/ice.js';
import { orb } from './figures/orb.js';
import { balloon, fleet, slash, sword } from './figures/paper.js';
import { cloud, hail } from './figures/sky.js';
import { tornado } from './figures/tornado.js';
/** 빛줄기로 그리지 않는 내 탄. 새 물건은 figures/에 그림을 만들고 여기에 추가한다. 테두리(ink)는 두르지 않는다. */
export const figures = { orb, missile, spear, crystal, flake, blade: boomerang, gale, tornado, hail, cloud, slash, balloon, fleet, sword };
export const figureOf = (id) => {
    const draw = figures[id];
    if (!draw)
        throw new Error(`Unknown shot figure: '${id}'`);
    return draw;
};
