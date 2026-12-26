import type { BadgeDef } from '../../config/badges.js';
import type { ThemeDef } from '../../config/types.js';
import type { Renderer } from '../../core/Renderer.js';
import { sprite, stamp } from '../stage/sprites.js';
import { badgeArts } from './badgeArts.js';

/** 스킬과 강화를 한눈에 알아보게 하는 네모 아이콘. (x, y)는 왼쪽 위. */
export const badge = (r: Renderer, t: ThemeDef, def: BadgeDef, x: number, y: number, size: number, edge = t.navy): void => {
  const draw = badgeArts[def.art];
  if (!draw) throw new Error(`Unknown badge art: '${def.art}'`);
  r.roundRect(x, y, size, size, size * 0.26, def.color, edge, 3);
  stamp(r.ctx, sprite(`badge:${def.art}|${size}`, size, (g) => {
    g.scale(size / 2, size / 2);
    draw(g);
  }), x + size / 2, y + size / 2);
};
