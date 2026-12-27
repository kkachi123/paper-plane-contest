import type { BadgeDef } from '../../config/badges.js';
import type { ThemeDef } from '../../config/types.js';
import type { Renderer } from '../../core/Renderer.js';
import { silhouette, sprite, stamp, type Sprite } from '../stage/sprites.js';
import { badgeArts } from './badgeArts.js';

const keyOf = (def: BadgeDef, size: number): string => `badge:${def.art}|${size}`;

const picture = (def: BadgeDef, size: number): Sprite => {
  const draw = badgeArts[def.art];
  if (!draw) throw new Error(`Unknown badge art: '${def.art}'`);
  return sprite(keyOf(def, size), size, (g) => {
    g.scale(size / 2, size / 2);
    draw(g);
  });
};

/** 스킬과 강화를 한눈에 알아보게 하는 네모 아이콘. (x, y)는 왼쪽 위. */
export const badge = (r: Renderer, t: ThemeDef, def: BadgeDef, x: number, y: number, size: number, edge = t.navy): void => {
  const art = picture(def, size);
  r.roundRect(x, y, size, size, size * 0.26, def.color, edge, 3);
  stamp(r.ctx, art, x + size / 2, y + size / 2);
};

/** 아직 얻지 못한 것: 바탕 없이 그림자만. (x, y)는 가운데. */
export const badgeShadow = (r: Renderer, t: ThemeDef, def: BadgeDef, x: number, y: number, size: number): void => stamp(r.ctx, silhouette(keyOf(def, size), picture(def, size), t.navy), x, y);
