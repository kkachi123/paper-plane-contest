import { look } from '../../config/look.js';
import type { Vec2 } from '../../core/math.js';
import type { ActiveItem, Balloon } from '../systems/ItemSystem.js';
import { badgeArts } from '../view/badgeArts.js';
import { disc, halo, inked, oval, sprite, stamp, TAU, type G } from './sprites.js';

const L = look.item;

/** 아이템 풍선: 색 풍선 안에 무엇인지 알려 주는 그림이 들어 있고, 끈이 흔들린다. */
export const drawBalloon = (g: G, { def, x, y }: Balloon, time: number): void => {
  stamp(g, halo(def.color, L.halo), x, y, 1 + Math.sin(time * 4) * 0.08, 0.6);
  g.strokeStyle = look.ink;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x, y + L.r + 5);
  g.quadraticCurveTo(x + Math.sin(time * 5) * 7, y + L.r + 15, x + Math.sin(time * 5 - 1) * 4, y + L.r + 27);
  g.stroke();
  const picture = sprite(`balloon:${def.id}`, L.r * 2 + 24, (k) => {
    const { r } = L;
    inked(k, [
      [(p) => (p.moveTo(0, r), p.lineTo(5, r + 7), p.lineTo(-5, r + 7), p.closePath()), def.color],
      [(p) => p.ellipse(0, 0, r * 0.96, r * 1.04, 0, 0, TAU), def.color],
    ], look.outline);
    disc(k, 0, 0, r * 0.74, '#ffffff');
    k.save();
    k.scale(r * 0.66, r * 0.66);
    badgeArts[def.badge.art](k);
    k.restore();
    k.globalAlpha = 0.75;
    oval(k, -r * 0.6, -r * 0.62, r * 0.2, r * 0.11, '#ffffff', -0.8);
  });
  g.save();
  g.translate(x, y);
  g.rotate(Math.sin(time * 2.2) * 0.09);
  stamp(g, picture, 0, 0);
  g.restore();
};

/** 비행기 둘레의 고리: 남은 시간만큼 줄어든다. 여러 개면 바깥으로 겹친다. 감싸는 막도 함께 그린다. */
export const drawAura = (g: G, { x, y }: Vec2, active: readonly ActiveItem[], time: number): void => {
  active.forEach(({ def, left }, i) => {
    const r = L.ring + i * L.ringGap;
    if (def.bubble) {
      // 곧 사라질 때는 깜빡여서 알린다
      const fade = left < L.warn ? 0.5 + 0.5 * Math.sin(time * 20) : 1;
      g.globalAlpha = 0.22 * fade;
      disc(g, x, y, L.bubble + Math.sin(time * 6) * 1.5, def.color);
      g.globalAlpha = 1;
    }
    g.lineCap = 'round';
    for (const [w, color] of [[L.ringWidth + look.outline * 2, look.ink], [L.ringWidth, def.color]] as const) {
      g.strokeStyle = color;
      g.lineWidth = w;
      g.beginPath();
      g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0.001, left));
      g.stroke();
    }
  });
};
